from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Campaign
from app.schemas import CampaignCreate, CampaignStatusUpdate
from app.routes.auth_routes import get_active_subscription_user

router = APIRouter(
    prefix="/campaigns",
    tags=["Campaigns"]
)


@router.post("/")
def create_campaign(
    data: CampaignCreate,
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    campaign = Campaign(
        user_id=user.id,
        name=data.name.strip(),
        property_location=data.property_location,
        property_type=data.property_type,
        property_details=data.property_details,
        budget=data.budget,
        status="draft"
    )

    db.add(campaign)
    db.commit()
    db.refresh(campaign)

    return campaign


@router.get("/")
def get_campaigns(
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    return db.query(Campaign).filter(
        Campaign.user_id == user.id
    ).order_by(
        Campaign.id.desc()
    ).all()


@router.get("/{campaign_id}")
def get_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id,
        Campaign.user_id == user.id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    return campaign


@router.patch("/{campaign_id}/status")
def update_campaign_status(
    campaign_id: int,
    data: CampaignStatusUpdate,
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    allowed_statuses = [
        "draft",
        "paused",
        "running",
        "completed"
    ]

    if data.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid status"
        )

    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id,
        Campaign.user_id == user.id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    campaign.status = data.status

    db.commit()
    db.refresh(campaign)

    return {
        "message": "Campaign status updated",
        "campaign_id": campaign.id,
        "status": campaign.status
    }


@router.delete("/{campaign_id}")
def delete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id,
        Campaign.user_id == user.id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    db.delete(campaign)
    db.commit()

    return {
        "message": "Campaign deleted"
    }