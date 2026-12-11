from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.models import Campaign, Lead, Call
from app.routes.auth_routes import (
    router as auth_router,
    get_current_user,
    get_active_subscription_user
)
from app.routes.campaign_routes import (
    router as campaign_router
)
from app.routes.lead_routes import (
    router as lead_router
)
from app.routes.upload_routes import (
    router as upload_router
)
from app.routes.call_routes import (
    router as call_router
)


# Create database tables
Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Sales Man",
    description=(
        "AI Real Estate Lead Management "
        "and Qualification Platform"
    ),
    version="1.0.0"
)


# Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Register routes
app.include_router(auth_router)
app.include_router(campaign_router)
app.include_router(lead_router)
app.include_router(upload_router)
app.include_router(call_router)


@app.get("/")
def home():

    return {
        "message": "AI Property Calling Agent API is running"
    }


@app.get("/health")
def health():

    return {
        "status": "healthy"
    }


@app.get("/dashboard/stats", tags=["Dashboard"])
def dashboard_stats(
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    campaigns = db.query(Campaign).filter(
        Campaign.user_id == user.id
    ).all()

    campaign_ids = [
        campaign.id
        for campaign in campaigns
    ]

    if not campaign_ids:

        return {
            "campaigns": 0,
            "total_leads": 0,
            "interested": 0,
            "not_interested": 0,
            "callbacks": 0,
            "pending": 0,
            "unreachable": 0,
            "calls": 0
        }

    total_leads = db.query(Lead).filter(
        Lead.campaign_id.in_(campaign_ids)
    ).count()

    interested = db.query(Lead).filter(
        Lead.campaign_id.in_(campaign_ids),
        Lead.status == "interested"
    ).count()

    not_interested = db.query(Lead).filter(
        Lead.campaign_id.in_(campaign_ids),
        Lead.status == "not_interested"
    ).count()

    callbacks = db.query(Lead).filter(
        Lead.campaign_id.in_(campaign_ids),
        Lead.status == "callback"
    ).count()

    pending = db.query(Lead).filter(
        Lead.campaign_id.in_(campaign_ids),
        Lead.status == "pending"
    ).count()

    unreachable = db.query(Lead).filter(
        Lead.campaign_id.in_(campaign_ids),
        Lead.status == "unreachable"
    ).count()

    calls = db.query(Call).filter(
        Call.campaign_id.in_(campaign_ids)
    ).count()

    return {
        "campaigns": len(campaigns),
        "total_leads": total_leads,
        "interested": interested,
        "not_interested": not_interested,
        "callbacks": callbacks,
        "pending": pending,
        "unreachable": unreachable,
        "calls": calls
    }