import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

# Load local .env if present
load_dotenv(BASE_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://psu_user:psu_password@127.0.0.1:5432/psu_job_hub")
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg2://", 1)
elif DATABASE_URL.startswith("postgresql://") and not DATABASE_URL.startswith("postgresql+"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://", 1)
SECRET_KEY = os.getenv("SECRET_KEY", "django-insecure-@gc8#q)l$%f*=(wnree32)@zpntdt$xc=4r!0127!!wkkh-(b4")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours
REFRESH_TOKEN_EXPIRE_DAYS = 7

MEDIA_DIR = BASE_DIR / "media"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)

# Google OAuth 2.0 SSO Configuration
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "").strip()
ALLOWED_PSU_DOMAINS = ("@phuket.psu.ac.th", "@psu.ac.th")
ALLOW_MANUAL_REGISTRATION = os.getenv("ALLOW_MANUAL_REGISTRATION", "false").lower() == "true"
ADMIN_EMAILS = {
    e.strip().lower()
    for e in os.getenv("ADMIN_EMAILS", "").split(",")
    if e.strip()
}

# LINE Messaging API Configuration
LINE_CHANNEL_ACCESS_TOKEN = os.getenv("LINE_CHANNEL_ACCESS_TOKEN", "").strip()
LINE_CHANNEL_SECRET = os.getenv("LINE_CHANNEL_SECRET", "").strip()
LINE_GROUP_ID = os.getenv("LINE_GROUP_ID", "").strip()
LINE_DEBUG_GROUP_ID = os.getenv("LINE_DEBUG_GROUP_ID", "false").lower() == "true"
PUBLIC_WEB_URL = os.getenv(
    "PUBLIC_WEB_URL", "https://budget-dorm-server.tail6de02b.ts.net"
).rstrip("/")

# Google Gemini API Configuration (Admin Dashboard AI Executive Summary)
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-flash-lite-latest").strip()

# CORS Origins
CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
