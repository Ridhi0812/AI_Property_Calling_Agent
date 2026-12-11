from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Lead, Campaign, Suppression
from app.schemas import LeadUpdate
from app.routes.auth_routes import (get_current_user,get_active_subscription_user)

router = APIRouter(
    prefix="/leads",
    tags=["Leads"]
)


def verify_lead_owner(
    lead_id: int,
    db: Session,
    user
):

    lead = db.query(Lead).filter(
        Lead.id == lead_id
    ).first()

    if lead is None:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    campaign = db.query(Campaign).filter(
        Campaign.id == lead.campaign_id,
        Campaign.user_id == user.id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return lead


# Suppression route ko lead ID route se pehle rakha hai.
@router.get("/suppression/list")
def get_suppression_list(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    return db.query(Suppression).filter(
        Suppression.user_id == user.id
    ).order_by(
        Suppression.id.desc()
    ).all()


@router.get("/")
def list_leads(
    status: str = None,
    campaign_id: int = None,
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    query = db.query(Lead).join(
        Campaign
    ).filter(
        Campaign.user_id == user.id
    )

    if status:
        query = query.filter(
            Lead.status == status
        )

    if campaign_id:
        query = query.filter(
            Lead.campaign_id == campaign_id
        )

    return query.order_by(
        Lead.id.desc()
    ).all()


@router.get("/{lead_id}")
def get_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    return verify_lead_owner(
        lead_id,
        db,
        user
    )


@router.patch("/{lead_id}")
def update_lead(
    lead_id: int,
    data: LeadUpdate,
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    lead = verify_lead_owner(
        lead_id,
        db,
        user
    )

    allowed_statuses = {
        "pending",
        "interested",
        "not_interested",
        "callback",
        "unreachable",
        "qualified",
        "do_not_call"
    }

    if data.status and data.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid lead status"
        )

    update_data = data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(lead, key, value)

    # DNC status automatically suppresses number
    if lead.do_not_call or lead.status == "do_not_call":

        lead.do_not_call = True
        lead.status = "do_not_call"

        existing = db.query(Suppression).filter(
            Suppression.user_id == user.id,
            Suppression.phone == lead.phone
        ).first()

        if existing is None:
            db.add(
                Suppression(
                    user_id=user.id,
                    phone=lead.phone,
                    reason="Marked Do Not Call"
                )
            )

    db.commit()
    db.refresh(lead)

    return lead


@router.post("/{lead_id}/opt-out")
def opt_out_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    lead = verify_lead_owner(
        lead_id,
        db,
        user
    )

    lead.do_not_call = True
    lead.status = "do_not_call"

    existing = db.query(Suppression).filter(
        Suppression.user_id == user.id,
        Suppression.phone == lead.phone
    ).first()

    if existing is None:

        suppression = Suppression(
            user_id=user.id,
            phone=lead.phone,
            reason="Customer opted out"
        )

        db.add(suppression)

    db.commit()

    return {
        "message": "Number added to suppression list",
        "phone": lead.phone,
        "do_not_call": True
    }