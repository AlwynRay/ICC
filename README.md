# Indian Coaching Classes – Landing Page (Flask)

Minimal Flask driver for the landing page with a working `/api/contact` endpoint.
Submissions are stored in `data/contacts.csv` and can optionally notify you by email
(configure SMTP creds in `.env`).

## Local Dev

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # then edit values
python app.py
```

Now open http://127.0.0.1:5000 in your browser.

## Environment Variables

Create a `.env` file with:

```ini
# Required only if you want email notifications. CSV logging works without these.
MAIL_FROM=you@example.com
MAIL_PASSWORD=your_app_password_or_smtp_password
MAIL_TO=admin@example.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
```

**Security note:** Never commit `.env` or real passwords. `.gitignore` already excludes it.

## Deploying (Gunicorn example)

```bash
pip install gunicorn
gunicorn -w 2 -b 0.0.0.0:8000 app:app
```

## Project Layout

```text
app.py
templates/
  index.html
data/                # created at runtime; contains contacts.csv
.env.example
requirements.txt
.gitignore
README.md
```
