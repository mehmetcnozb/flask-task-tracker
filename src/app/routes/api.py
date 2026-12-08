"""JSON API blueprint'i.

Aynı veriyi HTML yerine JSON olarak döndürür. Böylece başka bir uygulama
(ör. mobil uygulama ya da JavaScript) da görevlere ulaşabilir.
"""
from flask import Blueprint, g, jsonify, request, session

from ..decorators import api_login_required
from ..extensions import db
from ..models import Task
from .auth import authenticate_account, create_account, start_session
from .tasks import parse_due_date, read_task_form

api_bp = Blueprint("api", __name__)


def serialize_user(user):
    return {"id": user.id, "username": user.username} if user else None


def read_credentials(*password_fields):
    data = request.get_json(silent=True)
    fields = ("username", *password_fields)
    if isinstance(data, dict) and all(isinstance(data.get(field), str) for field in fields):
        return (data["username"].strip(), *(data[field] for field in password_fields))
    return None


def find_task(task_id):
    return Task.query.filter_by(id=task_id, user_id=g.user.id).first()


@api_bp.after_request
def prevent_api_caching(response):
    response.cache_control.no_store = True
    return response


@api_bp.get("/session")
def get_session():
    return jsonify({"user": serialize_user(g.user)})


@api_bp.post("/auth/register")
def register_account():
    credentials = read_credentials("password", "password2")
    if credentials is None:
        return jsonify({"error": "Kayıt alanlarını doldurun."}), 400
    user, error = create_account(*credentials)
    if error:
        return jsonify({"error": error}), 400
    return jsonify({"user": serialize_user(user)}), 201


@api_bp.post("/auth/login")
def login_account():
    credentials = read_credentials("password")
    if credentials is None:
        return jsonify({"error": "Kullanıcı adınızı ve şifrenizi girin."}), 400
    user = authenticate_account(*credentials)
    if user is None:
        return jsonify({"error": "Kullanıcı adı veya şifre hatalı."}), 401
    start_session(user)
    return jsonify({"user": serialize_user(user)})


@api_bp.post("/auth/logout")
def logout_account():
    if not request.is_json:
        return jsonify({"error": "JSON isteği gerekli."}), 415
    session.clear()
    return "", 204


@api_bp.route("/tasks", methods=["GET"])
@api_login_required
def get_tasks():
    tasks = Task.query.filter_by(user_id=g.user.id).order_by(Task.id).all()
    return jsonify([t.to_dict() for t in tasks])


@api_bp.route("/tasks/<int:task_id>", methods=["GET"])
@api_login_required
def get_task(task_id):
    task = find_task(task_id)
    if task is None:
        return jsonify({"error": "Görev bulunamadı."}), 404
    return jsonify(task.to_dict())


@api_bp.route("/tasks", methods=["POST"])
@api_login_required
def add_task():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        data = {}
    title = str(data.get("title", "")).strip()
    priority = data.get("priority", "medium")
    due = data.get("due_date")

    if not title:
        return jsonify({"error": "'title' alanı zorunlu."}), 400
    if not isinstance(priority, str) or priority not in Task.PRIORITIES:
        return jsonify({"error": "Geçersiz öncelik."}), 400
    if due is not None and not isinstance(due, str):
        return jsonify({"error": "Tarih formatı hatalı."}), 400
    try:
        due_date = parse_due_date(due or "")
    except ValueError:
        return jsonify({"error": "Tarih formatı hatalı."}), 400

    task = Task(
        title=title[:120],
        description=str(data.get("description", "")),
        priority=priority,
        due_date=due_date,
        user_id=g.user.id,
    )
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201


@api_bp.patch("/tasks/<int:task_id>")
@api_login_required
def update_task(task_id):
    task = find_task(task_id)
    if task is None:
        return jsonify({"error": "Görev bulunamadı."}), 404

    data = request.get_json(silent=True)
    form = {
        "title": task.title,
        "description": task.description or "",
        "priority": task.priority,
        "due_date": task.due_date.isoformat() if task.due_date else "",
    }
    if not isinstance(data, dict) or not data or data.keys() - (form.keys() | {"is_done"}):
        return jsonify({"error": "Güncellenecek görev alanları geçersiz."}), 400
    if "is_done" in data and not isinstance(data["is_done"], bool):
        return jsonify({"error": "Görev durumu geçersiz."}), 400

    changed_fields = form.keys() & data.keys()
    if changed_fields:
        for field in changed_fields:
            value = data[field]
            if field == "due_date" and value is None:
                value = ""
            if not isinstance(value, str):
                return jsonify({"error": "Görev alanları metin olmalı."}), 400
            form[field] = value
        changes, error = read_task_form(form)
        if error:
            return jsonify({"error": error}), 400
        for field in changed_fields:
            setattr(task, field, changes[field])

    if "is_done" in data:
        task.is_done = data["is_done"]
    db.session.commit()
    return jsonify(task.to_dict())


@api_bp.delete("/tasks/<int:task_id>")
@api_login_required
def delete_task(task_id):
    task = find_task(task_id)
    if task is None:
        return jsonify({"error": "Görev bulunamadı."}), 404
    db.session.delete(task)
    db.session.commit()
    return "", 204


@api_bp.route("/stats", methods=["GET"])
@api_login_required
def stats():
    tasks = g.user.tasks
    return jsonify({
        "toplam": len(tasks),
        "tamamlanan": sum(1 for t in tasks if t.is_done),
        "acik": sum(1 for t in tasks if not t.is_done),
        "geciken": sum(1 for t in tasks if t.is_overdue),
    })
