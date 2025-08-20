# app.py
import os
import csv
import re
from datetime import datetime
from email.message import EmailMessage

from flask import (
    Flask, render_template, render_template_string,
    request, jsonify
)
from jinja2 import TemplateNotFound

# Optional: load .env if available
try:
    from dotenv import load_dotenv
    load_dotenv()
except Exception:
    pass

app = Flask(__name__, template_folder="templates", static_folder="static")


# -----------------------------
# Helpers
# -----------------------------
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

def is_valid_email(addr: str) -> bool:
    return bool(EMAIL_RE.match(addr or ""))

def corsify(resp):
    # Simple CORS for same-origin fetch usage; safe to remove if unneeded
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    resp.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
    return resp

def send_mail(
    smtp_host, smtp_port, mail_from, mail_password,
    to_addr, subject, text_body, html_body=None, reply_to=None
):
    import smtplib

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = mail_from
    msg["To"] = to_addr
    if reply_to:
        msg["Reply-To"] = reply_to

    # Plain text (always include)
    msg.set_content(text_body or " ")

    # Optional HTML alternative
    if html_body:
        msg.add_alternative(html_body, subtype="html")

    if int(smtp_port) == 465:
        with smtplib.SMTP_SSL(smtp_host, int(smtp_port)) as s:
            s.login(mail_from, mail_password)
            s.send_message(msg)
    else:
        with smtplib.SMTP(smtp_host, int(smtp_port)) as s:
            s.starttls()
            s.login(mail_from, mail_password)
            s.send_message(msg)

def render_email_template(template_path: str, fallback_html: str, **ctx) -> str:
    """
    Try to render templates/emails/*.html.
    If not found, render the provided fallback_html string as a Jinja template.
    """
    try:
        return render_template(template_path, **ctx)
    except TemplateNotFound:
        return render_template_string(fallback_html, **ctx)


# -----------------------------
# Config (ENV)
# -----------------------------
MAIL_FROM = os.getenv("MAIL_FROM")
MAIL_PASSWORD = os.getenv("MAIL_PASSWORD")
MAIL_TO = os.getenv("MAIL_TO") or MAIL_FROM
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "465"))

BRAND = os.getenv("MAIL_BRAND", "Alwyn Classes")
CITY = os.getenv("MAIL_CITY", "Maharashtra State Board")
SITE_URL = os.getenv("SITE_URL", "https://example.com")

SUBJECT_ADMIN = os.getenv("MAIL_SUBJECT_ADMIN", "New Contact Form Submission")
SUBJECT_USER = os.getenv("MAIL_SUBJECT_USER", f"Thanks for contacting {BRAND}")


# -----------------------------
# Routes
# -----------------------------
@app.route("/", methods=["GET"])
def home():
    # Render homepage if available; otherwise show a minimal placeholder
    try:
        return render_template("index.html")
    except TemplateNotFound:
        return (
            f"<h1>{BRAND}</h1>"
            f"<p>Homepage template not found. "
            f"Create <code>templates/index.html</code> to customize.</p>",
            200,
        )

@app.route("/api/contact", methods=["POST", "OPTIONS"])
def api_contact():
    # Handle CORS preflight
    if request.method == "OPTIONS":
        return corsify(("", 204))

    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    message = (data.get("message") or "").strip()

    # Validate
    if not name or not is_valid_email(email) or not message:
        resp = jsonify({
            "ok": False,
            "message": "Name, valid email, and message are required."
        })
        return corsify(resp), 400

    # Persist to CSV
    try:
        os.makedirs("data", exist_ok=True)
        csv_path = os.path.join("data", "contacts.csv")
        file_exists = os.path.isfile(csv_path)
        with open(csv_path, "a", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            if not file_exists:
                writer.writerow(["timestamp_utc", "name", "email", "message"])
            writer.writerow([datetime.utcnow().isoformat(), name, email, message])
    except Exception as e:
        app.logger.exception("CSV write failed: %s", e)
        # We still continue—emailing can proceed even if CSV write failed.

    # Prepare emails
    sent_admin = False
    sent_user = False

    if all([MAIL_FROM, MAIL_PASSWORD, MAIL_TO]):
        try:
            # --- ADMIN EMAIL (plain + HTML) ---
            admin_text = (
                f"New inquiry received at {BRAND}\n\n"
                f"Name: {name}\nEmail: {email}\nCity/Board: {CITY}\n\n"
                f"Message:\n{message}\n"
            )
            admin_html_fallback = """\
<!doctype html>
<html><body style="font-family:Arial,Helvetica,sans-serif;background:#f6f8fb;padding:24px;">
  <div style="max-width:640px;margin:auto;background:#fff;border:1px solid #e5eaf2;border-radius:12px;padding:20px;">
    <h2 style="margin:0 0 8px;">New Inquiry — {{ brand }}</h2>
    <div style="color:#50607a;margin-bottom:12px;">
      From: <strong>{{ name }}</strong> &lt;{{ email }}&gt;<br>
      City/Board: {{ city }}
    </div>
    <div style="background:#f0f4ff;border:1px solid #d9e2ff;border-radius:10px;padding:12px;white-space:pre-wrap;">{{ message }}</div>
    <p style="color:#7a889b;font-size:12px;margin-top:14px;">Reply directly to this email to contact the student. © {{ year }} {{ brand }}.</p>
  </div>
</body></html>"""
            admin_html = render_email_template(
                "emails/admin.html",
                admin_html_fallback,
                brand=BRAND, city=CITY, name=name, email=email,
                message=message, year=datetime.utcnow().year
            )
            send_mail(
                SMTP_HOST, SMTP_PORT, MAIL_FROM, MAIL_PASSWORD,
                to_addr=MAIL_TO,
                subject=SUBJECT_ADMIN,
                text_body=admin_text,
                html_body=admin_html,
                reply_to=email  # reply goes to the student
            )
            sent_admin = True

            # --- USER ACK EMAIL (plain + HTML) ---
            user_text = (
                f"Hi {name},\n\n"
                f"Thanks for contacting {BRAND}. We’ve received your message and will reply soon.\n\n"
                f"--- Your message ---\n{message}\n\n"
                f"Regards,\n{BRAND}\n{CITY}\n"
            )
            user_html_fallback = """\
<!doctype html>
<html><body style="font-family:Arial,Helvetica,sans-serif;background:#f6f8fb;padding:24px;">
  <div style="max-width:640px;margin:auto;background:#fff;border:1px solid #e5eaf2;border-radius:12px;padding:20px;">
    <h2 style="margin:0 0 8px;">Hi {{ name }}, we’ve received your message.</h2>
    <p style="color:#50607a;">Thanks for contacting <strong>{{ brand }}</strong>. Our team will get back to you shortly.</p>
    <p><strong>Your message:</strong></p>
    <div style="background:#f0f4ff;border:1px solid #d9e2ff;border-radius:10px;padding:12px;white-space:pre-wrap;">{{ message }}</div>
    {% if cta_url %}
    <p><a href="{{ cta_url }}" style="display:inline-block;padding:10px 14px;border-radius:10px;background:#4f8cff;color:#fff;text-decoration:none;margin-top:12px;">Explore Courses</a></p>
    {% endif %}
    <p style="color:#7a889b;font-size:12px;margin-top:14px;">This is an automated acknowledgement. © {{ year }} {{ brand }}.</p>
  </div>
</body></html>"""
            user_html = render_email_template(
                "emails/user_ack.html",
                user_html_fallback,
                brand=BRAND, name=name, message=message,
                year=datetime.utcnow().year, cta_url=SITE_URL
            )
            send_mail(
                SMTP_HOST, SMTP_PORT, MAIL_FROM, MAIL_PASSWORD,
                to_addr=email,
                subject=SUBJECT_USER,
                text_body=user_text,
                html_body=user_html,
                reply_to=MAIL_TO  # replies come back to your classes inbox
            )
            sent_user = True

        except Exception as e:
            app.logger.exception("Email send failed: %s", e)
    else:
        app.logger.warning(
            "Email NOT sent: missing MAIL_FROM/MAIL_PASSWORD/MAIL_TO. "
            "Configure .env with Gmail App Password."
        )

    resp = jsonify({
        "ok": True,
        "message": "Thanks! We received your message.",
        "notified_admin": sent_admin,
        "acknowledged_user": sent_user
    })
    return corsify(resp), 200


@app.route("/health", methods=["GET"])
def health():
    return {
        "status": "ok",
        "time_utc": datetime.utcnow().isoformat(),
        "mail_from_set": bool(MAIL_FROM),
        "mail_to_set": bool(MAIL_TO),
        "smtp_port": SMTP_PORT,
    }, 200


# -----------------------------
# Entrypoint
# -----------------------------
if __name__ == "__main__":
    # Tip: set FLASK_ENV=development for auto-reload in local dev
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)), debug=True)
