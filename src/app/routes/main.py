"""React arayüzünü ve Flask sunum sayfasını sunan blueprint."""
from pathlib import Path

from flask import (
    Blueprint, abort, current_app, g, redirect, render_template, send_from_directory, url_for
)

main_bp = Blueprint("main", __name__)


def frontend_index():
    directory = current_app.config["FRONTEND_DIST"]
    if directory and (Path(directory) / "index.html").is_file():
        return send_from_directory(directory, "index.html", max_age=0)
    return None


@main_bp.route("/")
def index():
    return frontend_index() or classic_index()


@main_bp.get("/flask-demo")
def classic_index():
    # Giriş yapmış kullanıcıyı doğrudan görev listesine gönder
    if g.user:
        return redirect(url_for("tasks.list_tasks"))
    return render_template("index.html")


@main_bp.get("/giris", defaults={"fallback": "auth.login"})
@main_bp.get("/kayit", defaults={"fallback": "auth.register"})
@main_bp.get("/panel", defaults={"fallback": "tasks.list_tasks"})
@main_bp.get("/demo", defaults={"fallback": "main.index"})
def frontend_page(fallback):
    return frontend_index() or redirect(url_for(fallback))


@main_bp.get("/assets/<path:filename>")
def frontend_asset(filename):
    directory = current_app.config["FRONTEND_DIST"]
    if not directory:
        abort(404)
    return send_from_directory(Path(directory) / "assets", filename, max_age=31536000)
