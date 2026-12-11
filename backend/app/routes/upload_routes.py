from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    HTTPException
)
from sqlalchemy.orm import Session
import io

from app.database import get_db
from app.models import Campaign, Lead, Suppression
from app.services.excel_service import process_excel
from app.routes.auth_routes import get_active_subscription_user

router = APIRouter(
    prefix="/uploads",
    tags=["Excel Upload"]
)


@router.post("/leads/{campaign_id}")
async def upload_leads(
    campaign_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user=Depends(get_active_subscription_user)
):

    # Check campaign ownership
    campaign = db.query(Campaign).filter(
        Campaign.id == campaign_id,
        Campaign.user_id == user.id
    ).first()

    if campaign is None:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    # File type validation
    if not file.filename or not file.filename.lower().endswith(
        (".xlsx", ".xls")
    ):
        raise HTTPException(
            status_code=400,
            detail="Please upload an Excel file"
        )

    content = await file.read()

    # 10 MB upload limit
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="File size must be less than 10 MB"
        )

    try:
        processed = process_excel(
            io.BytesIO(content)
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    added = 0
    duplicates = 0
    suppressed = 0
    eligible = 0
    not_eligible = 0

    for item in processed:

        phone = item["phone"]

        # Duplicate in this campaign
        existing = db.query(Lead).filter(
            Lead.campaign_id == campaign_id,
            Lead.phone == phone
        ).first()

        if existing:
            duplicates += 1
            continue

        # Check suppression list
        blocked = db.query(Suppression).filter(
            Suppression.user_id == user.id,
            Suppression.phone == phone
        ).first()

        do_not_call = blocked is not None

        if do_not_call:
            lead_status = "do_not_call"
            suppressed += 1

        elif item["consent_status"] == "consented":
            lead_status = "pending"
            eligible += 1

        else:
            lead_status = "pending"
            not_eligible += 1

        lead = Lead(
            campaign_id=campaign_id,
            name=item["name"],
            phone=phone,
            consent_status=item["consent_status"],
            status=lead_status,
            do_not_call=do_not_call
        )

        db.add(lead)
        added += 1

    db.commit()

    return {
        "message": "Excel upload completed",
        "total_valid_numbers": len(processed),
        "added": added,
        "duplicates": duplicates,
        "suppressed": suppressed,
        "eligible_for_simulation": eligible,
        "not_eligible": not_eligible
    }