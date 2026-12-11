from app.models import Lead, Call, Campaign
from app.services.voice_agent import get_first_question


def simulate_call(
    db,
    lead_id: int,
    user_id: int
):

    lead = db.query(Lead).filter(
        Lead.id == lead_id
    ).first()

    if lead is None:
        return {
            "success": False,
            "message": "Lead not found"
        }

    campaign = db.query(Campaign).filter(
        Campaign.id == lead.campaign_id,
        Campaign.user_id == user_id
    ).first()

    if campaign is None:
        return {
            "success": False,
            "message": "Access denied"
        }

    # Never simulate calls for suppressed contacts
    if lead.do_not_call or lead.status == "do_not_call":
        return {
            "success": False,
            "message": "This contact is on the Do Not Call list"
        }

    # Require explicit consent
    if lead.consent_status != "consented":
        return {
            "success": False,
            "message": "Consent is required before calling"
        }

    # This is simulation, not a real call
    lead.call_attempts += 1
    lead.last_call_status = "simulated"

    transcript = (
        "SIMULATION ONLY - No real call was placed.\n"
        "Agent opening question:\n"
        + get_first_question()
    )

    call = Call(
        lead_id=lead.id,
        campaign_id=campaign.id,
        status="simulated",
        outcome="test_simulation",
        transcript=transcript,
        duration_seconds=0
    )

    db.add(call)
    db.commit()
    db.refresh(call)

    return {
        "success": True,
        "message": "Simulation completed. No real call was placed.",
        "lead_id": lead.id,
        "phone": lead.phone,
        "attempts": lead.call_attempts,
        "call_id": call.id,
        "status": "simulated",
        "agent_first_question": get_first_question()
    }