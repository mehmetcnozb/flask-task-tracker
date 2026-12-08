"""Ana sayfa blueprint'i."""
from flask import Blueprint, g, redirect, render_template, url_for

main_bp = Blueprint("main", __name__)


@main_bp.route("/")
def index():
    # Giriş yapmış kullanıcıyı doğrudan görev listesine gönder
    if g.user:
        return redirect(url_for("tasks.list_tasks"))
    return render_template("index.html")
