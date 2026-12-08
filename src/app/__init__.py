"""Application Factory (uygulama fabrikası).

Uygulamayı global bir değişken olarak değil, bir fonksiyonun içinde oluşturuyoruz.
Böylece:
  - farklı ayarlarla (normal / test) birden fazla uygulama oluşturabiliriz,
  - blueprint'leri, eklentileri ve hata yöneticilerini tek yerden bağlarız.
"""
from flask import Flask

from config import Config
from .extensions import db


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # 1) Eklentiler (Flask-SQLAlchemy)
    db.init_app(app)

    # 2) Blueprint'ler: her biri uygulamanın ayrı bir bölümü
    from .routes.main import main_bp
    from .routes.auth import auth_bp
    from .routes.tasks import tasks_bp
    from .routes.api import api_bp

    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp, url_prefix="/auth")
    app.register_blueprint(tasks_bp, url_prefix="/tasks")
    app.register_blueprint(api_bp, url_prefix="/api")

    # 3) Hata sayfaları, Jinja2 filtreleri ve CLI komutları
    from .errors import register_error_handlers
    from .filters import register_filters
    from .commands import register_commands

    register_error_handlers(app)
    register_filters(app)
    register_commands(app)

    # 4) Tablolar yoksa oluştur
    with app.app_context():
        db.create_all()

    return app
