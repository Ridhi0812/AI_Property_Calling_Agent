from typing import Optional
from pydantic import BaseModel, ConfigDict, Field


# ---------- Authentication ----------

class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: str
    password: str = Field(min_length=8)
    phone: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    phone: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


# ---------- Campaigns ----------

class CampaignCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    property_location: Optional[str] = None
    property_type: Optional[str] = None
    property_details: Optional[str] = None
    budget: Optional[str] = None


class CampaignStatusUpdate(BaseModel):
    status: str


class CampaignResponse(BaseModel):
    id: int
    name: str
    property_location: Optional[str] = None
    property_type: Optional[str] = None
    property_details: Optional[str] = None
    budget: Optional[str] = None
    status: str

    model_config = ConfigDict(from_attributes=True)


# ---------- Leads ----------

class LeadUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    budget: Optional[str] = None
    preferred_location: Optional[str] = None
    property_type: Optional[str] = None
    required_sqft: Optional[str] = None
    buying_timeline: Optional[str] = None
    purpose: Optional[str] = None
    notes: Optional[str] = None
    do_not_call: Optional[bool] = None


class LeadResponse(BaseModel):
    id: int
    campaign_id: int
    name: Optional[str] = None
    phone: str
    consent_status: str
    status: str
    budget: Optional[str] = None
    preferred_location: Optional[str] = None
    property_type: Optional[str] = None
    required_sqft: Optional[str] = None
    buying_timeline: Optional[str] = None
    purpose: Optional[str] = None
    do_not_call: bool
    call_attempts: int

    model_config = ConfigDict(from_attributes=True)