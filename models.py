"""Persistent entities for the single-user journal."""
from datetime import datetime
import uuid
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

def uid():
    return str(uuid.uuid4())

class Course(db.Model):
    id = db.Column(db.String(36), primary_key=True, default=uid)
    name = db.Column(db.String(100), nullable=False)
    credits = db.Column(db.Float, nullable=False)
    score = db.Column(db.Float, nullable=True)
    semester = db.Column(db.String(30), default='')
    status = db.Column(db.String(20), default='completed')
    created_at = db.Column(db.DateTime, default=datetime.now)

class Record(db.Model):
    id = db.Column(db.String(36), primary_key=True, default=uid)
    type = db.Column(db.String(20), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    time = db.Column(db.String(50))
    role = db.Column(db.String(50))
    description = db.Column(db.Text)
    semester = db.Column(db.String(30), default='')
    status = db.Column(db.String(20), default='ongoing')
    start_date = db.Column(db.String(10), default='')
    end_date = db.Column(db.String(10), default='')
    outcome = db.Column(db.Text, default='')
    evidence_url = db.Column(db.Text, default='')
    created_at = db.Column(db.DateTime, default=datetime.now)

class Milestone(db.Model):
    id = db.Column(db.String(36), primary_key=True, default=uid)
    target_type = db.Column(db.String(20), nullable=False)
    target_id = db.Column(db.String(36), nullable=False)
    date = db.Column(db.String(10), nullable=False)
    content = db.Column(db.Text, nullable=False)
    evidence_url = db.Column(db.Text, default='')
    next_step = db.Column(db.Text, default='')

class Settings(db.Model):
    id = db.Column(db.Integer, primary_key=True, default=1)
    total_credits = db.Column(db.Float, default=160)
    gpa_rule = db.Column(db.String(20), default='linear4')
    name = db.Column(db.String(100), default='')
    major = db.Column(db.String(100), default='')

def serialize(item):
    return {col.name: (getattr(item, col.name).isoformat() if isinstance(getattr(item, col.name), datetime) else getattr(item, col.name)) for col in item.__table__.columns}
