"""
SQLAlchemy ORM Models for User Accounts and Field Analysis History.
"""

import json
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from backend.app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)

    # Google OAuth account linking (google_sub = Google's stable account id)
    google_sub = Column(String(255), unique=True, nullable=True, index=True)
    auth_provider = Column(String(50), default="email", nullable=False)

    # Token verification fields
    verification_token_hash = Column(String(255), nullable=True)
    verification_token_expires_at = Column(DateTime, nullable=True)
    verification_sent_at = Column(DateTime, nullable=True)

    # Password reset fields (only SHA-256 token hashes are stored, never raw tokens)
    reset_token_hash = Column(String(255), nullable=True)
    reset_token_expires_at = Column(DateTime, nullable=True)
    reset_sent_at = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationship to history records
    field_analyses = relationship("FieldAnalysisHistory", back_populates="user", cascade="all, delete-orphan")


class FieldAnalysisHistory(Base):
    __tablename__ = "field_analysis_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    crop_type = Column(String(100), nullable=False)
    latitude = Column(Float, nullable=True) # Made nullable as per Phase 2 requirements
    longitude = Column(Float, nullable=True) # Made nullable as per Phase 2 requirements
    current_soil_moisture = Column(Float, nullable=False)
    soil_ph = Column(Float, nullable=False)
    soil_temperature = Column(Float, nullable=False)
    weather_temperature = Column(Float, nullable=False)
    weather_humidity = Column(Float, nullable=False)
    weather_precipitation = Column(Float, nullable=False)
    weather_wind_speed = Column(Float, nullable=False)
    recommendation_status = Column(String(100), nullable=False)
    priority = Column(String(50), nullable=False)
    reason = Column(Text, nullable=False)
    factors = Column(Text, nullable=False)  # Stored as JSON string list
    created_at = Column(DateTime, default=datetime.utcnow, index=True, nullable=False)

    # Relationship back to User
    user = relationship("User", back_populates="field_analyses")

    def get_factors_list(self):
        """Helper to parse JSON factors string back to a list of strings."""
        if not self.factors:
            return []
        try:
            return json.loads(self.factors)
        except Exception:
            return [self.factors]

    def to_dict(self):
        """Convert ORM model to dictionary output."""
        return {
            "id": self.id,
            "user_id": self.user_id,
            "crop_type": self.crop_type,
            "location": {},
            "weather": {
                "temperature": self.weather_temperature,
                "humidity": self.weather_humidity,
                "precipitation": self.weather_precipitation,
                "wind_speed": self.weather_wind_speed
            },
            "soil": {
                "current_soil_moisture": self.current_soil_moisture,
                "soil_ph": self.soil_ph,
                "soil_temperature": self.soil_temperature
            },
            "analysis": {
                "status": self.recommendation_status,
                "priority": self.priority,
                "reason": self.reason,
                "factors": self.get_factors_list()
            },
            "created_at": self.created_at.isoformat() if isinstance(self.created_at, datetime) else str(self.created_at)
        }


class Farm(Base):
    __tablename__ = "farms"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    name = Column(String(255), nullable=False)
    location = Column(String(255), nullable=True)
    district = Column(String(255), nullable=True)
    state = Column(String(255), nullable=True)
    country = Column(String(255), nullable=True)
    size = Column(Float, nullable=True)
    soil_type = Column(String(100), nullable=True)
    farming_method = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    user = relationship("User", backref="farms")
    crops = relationship("Crop", back_populates="farm", cascade="all, delete-orphan")


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    farm_id = Column(Integer, ForeignKey("farms.id"), index=True, nullable=False)
    name = Column(String(255), nullable=False)
    variety = Column(String(255), nullable=True)
    planting_date = Column(DateTime, nullable=True)
    expected_harvest_date = Column(DateTime, nullable=True)
    growth_stage = Column(String(100), nullable=True)
    health_status = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    farm = relationship("Farm", back_populates="crops")
