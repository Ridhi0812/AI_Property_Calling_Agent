from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Call, Campaign
from app.routes.auth_routes import get_active_subscription_user
from app.services.calling_service import simulate_call

router = APIRouter(
    prefix="/calls",
    tags=["Calls"]
)


@router.post("/simulate/{lead_id}")
def run_simulation(
    lead_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    result = simulate_call(
        db=db,
        lead_id=lead_id,
        user_id=user.id
    )

    if not result["success"]:
        raise HTTPException(
            status_code=400,
            detail=result["message"]
        )

    return result


@router.get("/")
def list_calls(
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    return db.query(Call).join(
        Campaign,
        Call.campaign_id == Campaign.id
    ).filter(
        Campaign.user_id == user.id
    ).order_by(
        Call.id.desc()
    ).all()


@router.get("/{call_id}")
def get_call(
    call_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    call = db.query(Call).filter(
        Call.id == call_id
    ).first()

    if call is None:
        raise HTTPException(
            status_code=404,
            detail="Call not found"
        )

    campaign = db.query(Campaign).filter(
        Campaign.id == call.campaign_id,
        Campaign.user_id == user.id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return call