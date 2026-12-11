import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "development-secret-key-change-before-production"
)

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./property_agent.db"
)

ALGORITHM = "HS256"

ACCESS_TOKEN_EXPIRE_MINUTES = 1440

# Exotel Configuration
EXOTEL_ACCOUNT_SID = os.getenv("EXOTEL_ACCOUNT_SID")
EXOTEL_API_KEY = os.getenv("EXOTEL_API_KEY")
EXOTEL_API_TOKEN = os.getenv("EXOTEL_API_TOKEN")
EXOTEL_SUBDOMAIN = os.getenv("EXOTEL_SUBDOMAIN", "api.exotel.com")
EXOTEL_REGION = os.getenv("EXOTEL_REGION", "Singapore")

# Calling Mode
CALLING_MODE = os.getenv("CALLING_MODE", "simulation")