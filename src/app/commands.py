"""Flask CLI komutları.

Terminalden çalıştırılır:
    flask --app run seed-demo   -> demo kullanıcı ve örnek görevler ekler
    flask --app run reset-db    -> tüm tabloları silip yeniden oluşturur
"""
from datetime import date, timedelta

import click

from .extensions import db
from .models import Task, User


def register_commands(app):
    @app.cli.command("reset-db")
    def reset_db():
        """Veritabanını sıfırlar."""
        db.drop_all()
        db.create_all()
        click.echo("Veritabanı sıfırlandı.")

    @app.cli.command("seed-demo")
    def seed_demo():
        """Sunumda kullanmak için demo kullanıcı ve görevler ekler."""
        if User.query.filter_by(username="demo").first():
            click.echo("Demo kullanıcı zaten var (demo / demo123).")
            return

        user = User(username="demo")
        user.set_password("demo123")
        db.session.add(user)
        db.session.flush()  # user.id değerini almak için

        today = date.today()
        samples = [
            ("Flask sunumunu hazırla", "Slaytlar + tablo", "high", today + timedelta(days=1), False),
            ("Django ödevine başla", "Ödev 3", "medium", today + timedelta(days=10), False),
            ("Kısa sınava çalış", "Python test", "high", today - timedelta(days=2), False),
            ("Hangman ödevini teslim et", "", "low", today - timedelta(days=12), True),
        ]
        for title, desc, prio, due, done in samples:
            db.session.add(Task(
                title=title, description=desc, priority=prio,
                due_date=due, is_done=done, user_id=user.id,
            ))

        db.session.commit()
        click.echo("Demo verisi eklendi. Giriş: demo / demo123")
