from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import jwt
import bcrypt
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Config
LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
JWT_SECRET = os.environ.get('JWT_SECRET')
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD')

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# --- Models ---
class LoginRequest(BaseModel):
    email: str
    password: str

class InquiryCreate(BaseModel):
    name: str
    phone: str
    message: Optional[str] = ""
    source: str = "website"

class Inquiry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: str
    message: str = ""
    source: str = "website"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None

class NotesRequest(BaseModel):
    subject: str
    chapter: str
    board: str = "Maharashtra Board"
    grade: str = "10th"

class TestPaperRequest(BaseModel):
    subject: str
    chapter: str
    board: str = "Maharashtra Board"
    grade: str = "10th"
    difficulty: str = "medium"

class ContentRequest(BaseModel):
    content_type: str  # whatsapp, reel, ad
    topic: str
    tone: str = "persuasive"
    target: str = "students"

# --- Auth helpers ---
async def seed_admin():
    existing = await db.admins.find_one({"email": ADMIN_EMAIL}, {"_id": 0})
    if not existing:
        hashed = bcrypt.hashpw(ADMIN_PASSWORD.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        await db.admins.insert_one({
            "id": str(uuid.uuid4()),
            "email": ADMIN_EMAIL,
            "password_hash": hashed,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info("Admin user seeded")

def create_token(email: str) -> str:
    payload = {
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=24)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=["HS256"])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# --- Auth routes ---
@api_router.post("/auth/login")
async def login(req: LoginRequest):
    admin = await db.admins.find_one({"email": req.email}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not bcrypt.checkpw(req.password.encode('utf-8'), admin['password_hash'].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(req.email)
    return {"token": token, "email": req.email}

@api_router.get("/auth/me")
async def get_me(user=Depends(verify_token)):
    return {"email": user["email"]}

# --- Public routes ---
@api_router.get("/")
async def root():
    return {"message": "ICC Coaching API"}

@api_router.get("/courses")
async def get_courses():
    return {
        "courses": [
            {"id": "1", "name": "10th Maharashtra Board", "subjects": ["Maths", "Science", "English", "Social Science"], "batch": "2025-26", "seats": 30, "seats_left": 7, "price": "15,000/year"},
            {"id": "2", "name": "12th Science (PCM)", "subjects": ["Physics", "Chemistry", "Maths"], "batch": "2025-26", "seats": 25, "seats_left": 4, "price": "25,000/year"},
            {"id": "3", "name": "12th Science (PCB)", "subjects": ["Physics", "Chemistry", "Biology"], "batch": "2025-26", "seats": 25, "seats_left": 6, "price": "25,000/year"},
            {"id": "4", "name": "JEE/NEET Foundation", "subjects": ["Physics", "Chemistry", "Maths/Bio"], "batch": "2025-26", "seats": 20, "seats_left": 3, "price": "35,000/year"},
        ]
    }

@api_router.get("/testimonials")
async def get_testimonials():
    return {
        "testimonials": [
            {"id": "1", "name": "Priya Sharma", "score": "96%", "exam": "10th Board", "text": "ICC transformed my preparation completely. From struggling with 70% to scoring 96% in boards. The AI notes and test papers were game-changers!", "image": "testimonial_1"},
            {"id": "2", "name": "Rahul Deshmukh", "score": "94%", "exam": "12th Science", "text": "Best coaching in the city. The teachers explain concepts so clearly and the AI assistant helped me clear doubts at midnight before exams.", "image": "testimonial_2"},
            {"id": "3", "name": "Ananya Patil", "score": "AIR 342", "exam": "JEE Mains", "text": "I never thought I could crack JEE from a local coaching. ICC proved me wrong. Their systematic approach and AI tools gave me an edge.", "image": "testimonial_3"},
        ]
    }

@api_router.get("/results")
async def get_results():
    return {
        "highlights": [
            {"metric": "500+", "label": "Students Enrolled"},
            {"metric": "95%", "label": "Pass Rate"},
            {"metric": "50+", "label": "Toppers Produced"},
            {"metric": "4.9/5", "label": "Student Rating"},
        ]
    }

# --- Inquiry routes ---
@api_router.post("/inquiries")
async def create_inquiry(data: InquiryCreate):
    inquiry = Inquiry(**data.model_dump())
    doc = inquiry.model_dump()
    await db.inquiries.insert_one(doc)
    return {"status": "success", "message": "Inquiry submitted successfully"}

@api_router.get("/inquiries", response_model=List[Inquiry])
async def get_inquiries(user=Depends(verify_token)):
    inquiries = await db.inquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return inquiries

# --- AI Chat routes ---
@api_router.post("/chat")
async def chat_with_ai(req: ChatRequest):
    session_id = req.session_id or str(uuid.uuid4())
    
    # Fetch chat history from DB
    history = await db.chat_history.find(
        {"session_id": session_id}, {"_id": 0}
    ).sort("created_at", 1).to_list(50)
    
    system_msg = """You are ICC's AI Study Assistant. You help students with:
- Answering academic doubts (Maharashtra Board, JEE, NEET)
- Recommending study plans
- Explaining concepts clearly
- Providing exam tips and tricks

Be smart, supportive, and precise. Use simple language. If a student seems stressed, be encouraging.
Keep answers focused and exam-oriented. Use examples where helpful."""
    
    chat = LlmChat(
        api_key=LLM_KEY,
        session_id=session_id,
        system_message=system_msg
    ).with_model("openai", "gpt-4o-mini")
    
    # Replay history for context
    for h in history:
        if h.get("role") == "user":
            chat.history.append({"role": "user", "content": h["content"]})
        else:
            chat.history.append({"role": "assistant", "content": h["content"]})
    
    user_message = UserMessage(text=req.message)
    
    # Retry logic for transient LLM failures
    response = None
    for attempt in range(3):
        try:
            response = await chat.send_message(user_message)
            break
        except Exception as e:
            logger.warning(f"Chat attempt {attempt+1} failed: {e}")
            if attempt == 2:
                raise HTTPException(status_code=503, detail="AI assistant is temporarily unavailable. Please try again.")
    
    # Store messages
    now = datetime.now(timezone.utc).isoformat()
    await db.chat_history.insert_many([
        {"session_id": session_id, "role": "user", "content": req.message, "created_at": now},
        {"session_id": session_id, "role": "assistant", "content": response, "created_at": now}
    ])
    
    return {"response": response, "session_id": session_id}

# --- Notes Generation ---
@api_router.post("/notes/generate")
async def generate_notes(req: NotesRequest):
    prompt = f"""Generate comprehensive exam-focused notes for:
Subject: {req.subject}
Chapter: {req.chapter}
Board: {req.board}
Grade: {req.grade}

Requirements:
- Cover EVERY topic in the chapter
- No unnecessary theory - only exam-relevant content
- Direct answers that can be written in exams
- Memory tricks and mnemonics
- Expected questions with model answers
- Important formulas/definitions highlighted
- Mark important points with stars

Format with clear headings, bullet points, and sections.
Goal: 100% marks optimization."""

    chat = LlmChat(
        api_key=LLM_KEY,
        session_id=str(uuid.uuid4()),
        system_message="You are an expert education content creator specializing in Maharashtra Board and competitive exam preparation. Generate precise, exam-focused study material."
    ).with_model("openai", "gpt-4o-mini")
    
    response = await chat.send_message(UserMessage(text=prompt))
    return {"notes": response, "subject": req.subject, "chapter": req.chapter}

# --- Test Paper Generation ---
@api_router.post("/test-paper/generate")
async def generate_test_paper(req: TestPaperRequest):
    prompt = f"""Generate a full-length test paper for:
Subject: {req.subject}
Chapter: {req.chapter}
Board: {req.board}
Grade: {req.grade}
Difficulty: {req.difficulty}

Format:
SECTION A - MCQs (1 mark each, 10 questions)
SECTION B - Short Answers (2 marks each, 5 questions)
SECTION C - Long Answers (4 marks each, 3 questions)
SECTION D - Application/Numerical (5 marks each, 2 questions)

Total Marks: 40
Time: 1.5 hours

Include:
- Clear question numbering
- Marks for each question
- Mix of difficulty levels
- Answer key at the end with brief explanations

Align with {req.board} exam pattern."""

    chat = LlmChat(
        api_key=LLM_KEY,
        session_id=str(uuid.uuid4()),
        system_message="You are an expert test paper creator for Indian board exams. Create papers that match the exact pattern and difficulty of actual board examinations."
    ).with_model("openai", "gpt-4o-mini")
    
    response = await chat.send_message(UserMessage(text=prompt))
    return {"paper": response, "subject": req.subject, "chapter": req.chapter, "difficulty": req.difficulty}

# --- Content Generation (Admin) ---
@api_router.post("/content/generate")
async def generate_content(req: ContentRequest, user=Depends(verify_token)):
    prompts = {
        "whatsapp": f"""Generate 3 WhatsApp marketing messages for ICC Coaching Classes about: {req.topic}
Target: {req.target}

Rules:
- Short, punchy messages
- Hinglish allowed
- Clear CTA (Call/WhatsApp link)
- Use urgency + authority

Generate 3 variations:
1. Soft approach
2. Hard sell
3. Parent-focused""",
        "reel": f"""Create a viral Instagram Reel script for ICC Coaching Classes about: {req.topic}

Structure:
- Hook (first 2 seconds) - attention grabbing
- Problem statement
- Emotional trigger
- Solution (ICC)
- CTA

Tone: Relatable, slightly dramatic, high engagement
Duration: 30-60 seconds
Include: Visual directions, text overlays, music suggestions""",
        "ad": f"""Generate Facebook & Google ad copies for ICC Coaching Classes about: {req.topic}
Target: {req.target}

Include for each platform:
- 3 Headlines (short, impactful)
- 2 Descriptions
- Hook line
- CTA

Focus: Parents' psychology, Results, Trust building"""
    }
    
    prompt = prompts.get(req.content_type, prompts["whatsapp"])
    
    chat = LlmChat(
        api_key=LLM_KEY,
        session_id=str(uuid.uuid4()),
        system_message="You are an expert digital marketing copywriter for Indian coaching classes. Create high-converting content that drives enrollments."
    ).with_model("openai", "gpt-4o-mini")
    
    response = await chat.send_message(UserMessage(text=prompt))
    
    # Store generated content
    await db.generated_content.insert_one({
        "id": str(uuid.uuid4()),
        "content_type": req.content_type,
        "topic": req.topic,
        "content": response,
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    return {"content": response, "content_type": req.content_type}

@api_router.get("/content/history")
async def get_content_history(user=Depends(verify_token)):
    history = await db.generated_content.find({}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return {"history": history}

# --- Admin Stats ---
@api_router.get("/admin/stats")
async def get_admin_stats(user=Depends(verify_token)):
    inquiries_count = await db.inquiries.count_documents({})
    chats_count = await db.chat_history.count_documents({})
    content_count = await db.generated_content.count_documents({})
    return {
        "inquiries": inquiries_count,
        "ai_chats": chats_count,
        "content_generated": content_count
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    await seed_admin()
    logger.info("ICC Coaching API started")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
