from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    ForeignKey,
    DateTime,
    Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    full_name = Column(
        String(150),
        nullable=False
    )

    email = Column(
        String(150),
        unique=True,
        index=True,
        nullable=False
    )

    password_hash = Column(
        String(255),
        nullable=False
    )

    phone = Column(
        String(20),
        nullable=True
    )

    is_active = Column(
        Boolean,
        default=True
    )


    trial_start_date = Column(
        DateTime(timezone=True),
        nullable=True
    )

    trial_end_date = Column(
        DateTime(timezone=True),
        nullable=True
    )

    subscription_status = Column(
        String(30),
        default="trial",
        nullable=False
    )

    subscription_plan = Column(
        String(50),
        nullable=True
    )

    subscription_start_date = Column(
        DateTime(timezone=True),
        nullable=True
    )

    subscription_end_date = Column(
        DateTime(timezone=True),
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    campaigns = relationship(
        "Campaign",
        back_populates="owner",
        cascade="all, delete-orphan"
    )


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    name = Column(
        String(200),
        nullable=False
    )

    property_location = Column(
        String(200)
    )

    property_type = Column(
        String(100)
    )

    property_details = Column(
        Text
    )

    budget = Column(
        String(100)
    )

    status = Column(
        String(30),
        default="draft"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    owner = relationship(
        "User",
        back_populates="campaigns"
    )

    leads = relationship(
        "Lead",
        back_populates="campaign",
        cascade="all, delete-orphan"
    )


class Lead(Base):
    __tablename__ = "leads"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    campaign_id = Column(
        Integer,
        ForeignKey("campaigns.id"),
        nullable=False,
        index=True
    )

    name = Column(
        String(150)
    )

    phone = Column(
        String(30),
        nullable=False
    )

    consent_status = Column(
        String(30),
        default="unknown"
    )

    status = Column(
        String(40),
        default="pending"
    )

    budget = Column(
        String(100)
    )

    preferred_location = Column(
        String(200)
    )

    property_type = Column(
        String(100)
    )

    required_sqft = Column(
        String(100)
    )

    buying_timeline = Column(
        String(100)
    )

    purpose = Column(
        String(100)
    )

    notes = Column(
        Text
    )

    do_not_call = Column(
        Boolean,
        default=False
    )

    call_attempts = Column(
        Integer,
        default=0
    )

    last_call_status = Column(
        String(50)
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    campaign = relationship(
        "Campaign",
        back_populates="leads"
    )


class Call(Base):
    __tablename__ = "calls"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    lead_id = Column(
        Integer,
        ForeignKey("leads.id"),
        nullable=False,
        index=True
    )

    campaign_id = Column(
        Integer,
        ForeignKey("campaigns.id"),
        nullable=False,
        index=True
    )

    status = Column(
        String(50),
        default="simulated"
    )

    outcome = Column(
        String(100)
    )

    transcript = Column(
        Text
    )

    duration_seconds = Column(
        Integer,
        default=0
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class Suppression(Base):
    __tablename__ = "suppression_list"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    phone = Column(
        String(30),
        nullable=False,
        index=True
    )

    reason = Column(
        String(200),
        default="Customer opted out"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )