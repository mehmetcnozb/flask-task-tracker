"""Eklenti nesneleri.

db nesnesini burada ayrı oluşturuyoruz ki hem models.py hem de create_app()
aynı nesneyi kullanabilsin (döngüsel import sorunu yaşamamak için).
"""
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()
