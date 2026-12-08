"""Kimlik doğrulama blueprint'i: kayıt, giriş, çıkış.

Giriş yapan kullanıcının id'sini Flask'ın session nesnesinde tutuyoruz.
Session, SECRET_KEY ile imzalanmış bir çerezdir; kullanıcı içeriğini
değiştiremez.
"""
from flask import (
    Blueprint, flash, g, redirect, render_template, request, session, url_for
)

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


@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        password2 = request.form.get("password2", "")

        error = None
        if len(username) < 3:
            error = "Kullanıcı adı en az 3 karakter olmalı."
        elif len(password) < 6:
            error = "Şifre en az 6 karakter olmalı."
        elif password != password2:
            error = "Şifreler birbiriyle aynı değil."
        elif User.query.filter_by(username=username).first():
            error = f"'{username}' kullanıcı adı zaten alınmış."

        if error:
            flash(error, "danger")
        else:
            user = User(username=username)
            user.set_password(password)
            db.session.add(user)
            db.session.commit()
            flash("Kayıt başarılı! Şimdi giriş yapabilirsiniz.", "success")
            return redirect(url_for("auth.login"))

    return render_template("auth/register.html")


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        user = User.query.filter_by(username=username).first()

        if user is None or not user.check_password(password):
            flash("Kullanıcı adı veya şifre hatalı.", "danger")
        else:
            session.clear()
            session["user_id"] = user.id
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
