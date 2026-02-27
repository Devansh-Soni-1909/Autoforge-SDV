"""SQLAlchemy ORM models for AutoForge-SDV."""
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from database import Base


class Requirement(Base):
    __tablename__ = "requirements"
    id = Column(Integer, primary_key=True, index=True)
    requirement_id = Column(String, unique=True, index=True)
    original_text = Column(Text)
    refined_text = Column(Text)
    safety_level = Column(String)
    confidence_score = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)


class Service(Base):
    __tablename__ = "services"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    linked_requirement = Column(String)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class Version(Base):
    __tablename__ = "versions"
    id = Column(Integer, primary_key=True, index=True)
    version_number = Column(String)
    threshold = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)


class Test(Base):
    __tablename__ = "tests"
    id = Column(Integer, primary_key=True, index=True)
    requirement_id = Column(String)
    coverage = Column(Float)
    status = Column(String)
    retries = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
