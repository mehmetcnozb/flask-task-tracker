"""Görev blueprint'i: listeleme, ekleme, düzenleme, tamamlama, silme (CRUD)."""
from datetime import datetime

from flask import (
    Blueprint, abort, flash, g, redirect, render_template, request, url_for
)

from ..decorators import login_required
from ..extensions import db
from ..models import Task

tasks_bp = Blueprint("tasks", __name__)

# Listeleme sayfasındaki filtreler: URL'deki ?durum=... değeri
STATUS_FILTERS = {"tumu": "Tümü", "acik": "Açık", "bitti": "Tamamlanan"}


# ---------------------------------------------------------------------------
# Yardımcı fonksiyonlar (tekrar eden kodu tek yerde topluyoruz)
# ---------------------------------------------------------------------------
def get_own_task_or_404(task_id):
    """Görevi bul; yoksa 404, başkasına aitse 403 döndür."""
    task = db.get_or_404(Task, task_id)
    if task.user_id != g.user.id:
        abort(403)
    return task


def parse_due_date(value):
    value = value.strip()
    return datetime.strptime(value, "%Y-%m-%d").date() if value else None


def read_task_form(form):
    """Formdan gelen veriyi okur ve kontrol eder.

    Geriye (veri sözlüğü, hata mesajı) döner. Hata yoksa hata None olur.
    Hem ekleme hem düzenleme bu fonksiyonu kullanır.
    """
    data = {
        "title": form.get("title", "").strip(),
        "description": form.get("description", "").strip(),
        "priority": form.get("priority", "medium"),
        "due_date": None,
    }

    if not data["title"]:
        return data, "Görev başlığı boş olamaz."
    if len(data["title"]) > 120:
        return data, "Görev başlığı en fazla 120 karakter olabilir."
    if data["priority"] not in Task.PRIORITIES:
        return data, "Geçersiz öncelik seçildi."

    try:
        data["due_date"] = parse_due_date(form.get("due_date", ""))
    except ValueError:
        return data, "Tarih formatı hatalı."

    return data, None


# ---------------------------------------------------------------------------
# Route'lar
# ---------------------------------------------------------------------------
@tasks_bp.route("/")
@login_required
def list_tasks():
    status = request.args.get("durum", "tumu")
    search = request.args.get("q", "").strip()

    query = Task.query.filter_by(user_id=g.user.id)
    if status == "acik":
        query = query.filter_by(is_done=False)
    elif status == "bitti":
        query = query.filter_by(is_done=True)
    if search:
        query = query.filter(Task.title.ilike(f"%{search}%"))

    tasks = query.order_by(Task.is_done, Task.due_date.is_(None), Task.due_date).all()

    # Üstteki küçük istatistik kutuları için
    all_tasks = g.user.tasks
    stats = {
        "toplam": len(all_tasks),
        "bitti": sum(1 for t in all_tasks if t.is_done),
        "geciken": sum(1 for t in all_tasks if t.is_overdue),
    }

    return render_template(
        "tasks/list.html",
        tasks=tasks,
        stats=stats,
        status=status,
        search=search,
        status_filters=STATUS_FILTERS,
    )


@tasks_bp.route("/new", methods=["GET", "POST"])
@login_required
def create_task():
    data = {}
    if request.method == "POST":
        data, error = read_task_form(request.form)
        if error:
            flash(error, "danger")
        else:
            task = Task(user_id=g.user.id, **data)
            db.session.add(task)
            db.session.commit()
            flash("Görev eklendi.", "success")
            return redirect(url_for("tasks.list_tasks"))

    return render_template(
        "tasks/form.html", task=data, page_title="Yeni Görev", button="Ekle"
    )


@tasks_bp.route("/<int:task_id>/edit", methods=["GET", "POST"])
@login_required
def edit_task(task_id):
    task = get_own_task_or_404(task_id)

    if request.method == "POST":
        data, error = read_task_form(request.form)
        if error:
            flash(error, "danger")
        else:
            for key, value in data.items():
                setattr(task, key, value)
            db.session.commit()
            flash("Görev güncellendi.", "success")
            return redirect(url_for("tasks.list_tasks"))

    return render_template(
        "tasks/form.html", task=task, page_title="Görevi Düzenle", button="Kaydet"
    )


@tasks_bp.route("/<int:task_id>/toggle", methods=["POST"])
@login_required
def toggle_task(task_id):
    task = get_own_task_or_404(task_id)
    task.is_done = not task.is_done
    db.session.commit()
    flash("Görev tamamlandı." if task.is_done else "Görev tekrar açıldı.", "info")
    return redirect(request.referrer or url_for("tasks.list_tasks"))


@tasks_bp.route("/<int:task_id>/delete", methods=["POST"])
@login_required
def delete_task(task_id):
    task = get_own_task_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    flash("Görev silindi.", "warning")
    return redirect(url_for("tasks.list_tasks"))
