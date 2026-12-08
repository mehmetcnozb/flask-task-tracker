"""Uygulama ayarları.

Ayarları kodun içine dağıtmak yerine tek bir yerde topluyoruz.
create_app() hangi sınıfı alırsa o ayarlarla çalışır (normal / test).
"""
import os

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


class Config:
    # Session çerezlerini imzalamak için kullanılır.
    # Gerçek ortamda ortam değişkeninden (SECRET_KEY) okunmalı.
    SECRET_KEY = os.environ.get("SECRET_KEY", "gelistirme-icin-gizli-anahtar")

    # Veritabanı: varsayılan olarak proje klasöründe bir SQLite dosyası
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL", "sqlite:///" + os.path.join(BASE_DIR, "gorevler.db")
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False


class TestConfig(Config):
    """Testlerde gerçek veritabanını bozmamak için bellekte çalışan SQLite."""
    TESTING = True
    SECRET_KEY = "test-anahtari"
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
