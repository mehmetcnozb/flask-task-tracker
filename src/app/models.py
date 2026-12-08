"""Veritabanı modelleri (Flask-SQLAlchemy ORM).

Her sınıf bir tabloya, her sınıf değişkeni bir sütuna karşılık gelir.
SQL yazmadan Python nesneleriyle veri ekleyip okuyabiliyoruz.
"""
from datetime import date, datetime

from werkzeug.security import check_password_hash, generate_password_hash

from .extensions import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)

    # Bir kullanıcının birden çok görevi olabilir (1 - N ilişki).
    # Kullanıcı silinirse görevleri de silinir.
    tasks = db.relationship(
        "Task", backref="owner", lazy=True, cascade="all, delete-orphan"
    )

    def set_password(self, password):
        # Şifreyi asla düz metin olarak saklamıyoruz, Werkzeug ile hash'liyoruz.
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f"<User {self.username}>"


class Task(db.Model):
    __tablename__ = "tasks"

    # Öncelik değerleri: veritabanında kısa kod, ekranda Türkçe karşılığı
    PRIORITIES = {"low": "Düşük", "medium": "Orta", "high": "Yüksek"}

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, default="")
    priority = db.Column(db.String(10), nullable=False, default="medium")
    due_date = db.Column(db.Date, nullable=True)
    is_done = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.now)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    @property
    def is_overdue(self):
        """Son tarihi geçmiş ve hâlâ tamamlanmamış mı?"""
        return (
            not self.is_done
            and self.due_date is not None
            and self.due_date < date.today()
        )

    def to_dict(self):
        """API'de JSON olarak döndürmek için sözlüğe çevirir."""
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "priority": self.priority,
            "due_date": self.due_date.isoformat() if self.due_date else None,
            "is_done": self.is_done,
            "is_overdue": self.is_overdue,
            "created_at": self.created_at.isoformat(timespec="seconds"),
        }

    def __repr__(self):
        return f"<Task {self.title}>"
