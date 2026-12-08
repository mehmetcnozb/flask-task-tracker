"""Kimlik doğrulama blueprint'i: kayıt, giriş, çıkış.

Giriş yapan kullanıcının id'sini Flask'ın session nesnesinde tutuyoruz.
Session, SECRET_KEY ile imzalanmış bir çerezdir; kullanıcı içeriğini
değiştiremez.
"""
from flask import (
    Blueprint, flash, g, redirect, render_template, request, session, url_for
)
from sqlalchemy.exc import IntegrityError

from ..extensions import db
from ..models import User

auth_bp = Blueprint("auth", __name__)


@auth_bp.before_app_request
def load_logged_in_user():
    """Her istekten önce çalışır: session'daki kullanıcıyı g.user'a koyar.

    g nesnesi sadece o isteğe özeldir. Böylece view'larda ve şablonlarda
    g.user ile o anki kullanıcıya ulaşabiliyoruz.
    """
    user_id = session.get("user_id")
    g.user = db.session.get(User, user_id) if user_id else None


def is_safe_next(url):
    """Sadece kendi sitemizin içindeki adreslere yönlendirme yap."""
    return bool(url) and url.startswith("/") and not url.startswith("//")


def create_account(username, password, password2):
    if not 3 <= len(username) <= 50:
        return None, "Kullanıcı adı 3 ile 50 karakter arasında olmalı."
    if len(password) < 6:
        return None, "Şifre en az 6 karakter olmalı."
    if password != password2:
        return None, "Şifreler birbiriyle aynı değil."

    user = User(username=username)
    user.set_password(password)
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return None, f"'{username}' kullanıcı adı zaten alınmış."
    return user, None


def authenticate_account(username, password):
    user = User.query.filter_by(username=username).first()
    return user if user and user.check_password(password) else None


def start_session(user):
    session.clear()
    session["user_id"] = user.id


@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        password2 = request.form.get("password2", "")

        _, error = create_account(username, password, password2)

        if error:
            flash(error, "danger")
        else:
            flash("Kayıt başarılı! Şimdi giriş yapabilirsiniz.", "success")
            return redirect(url_for("auth.login"))

    return render_template("auth/register.html")


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        user = authenticate_account(username, password)

        if user is None:
            flash("Kullanıcı adı veya şifre hatalı.", "danger")
        else:
            start_session(user)
            flash(f"Hoş geldin, {user.username}!", "success")

            next_url = request.args.get("next")
            if is_safe_next(next_url):
                return redirect(next_url)
            return redirect(url_for("tasks.list_tasks"))

    return render_template("auth/login.html")


@auth_bp.route("/logout")
def logout():
    session.clear()
    flash("Çıkış yapıldı.", "info")
    return redirect(url_for("main.index"))
