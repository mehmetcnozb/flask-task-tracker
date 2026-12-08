"""JSON API blueprint'i.

Aynı veriyi HTML yerine JSON olarak döndürür. Böylece başka bir uygulama
(ör. mobil uygulama ya da JavaScript) da görevlere ulaşabilir.
"""
from flask import Blueprint, g, jsonify, request

from ..decorators import api_login_required
from ..extensions import db
from ..models import Task

api_bp = Blueprint("api", __name__)


@api_bp.route("/tasks", methods=["GET"])
@api_login_required
def get_tasks():
    tasks = Task.query.filter_by(user_id=g.user.id).order_by(Task.id).all()
    return jsonify([t.to_dict() for t in tasks])


@api_bp.route("/tasks/<int:task_id>", methods=["GET"])
@api_login_required
def get_task(task_id):
    task = db.session.get(Task, task_id)
    if task is None or task.user_id != g.user.id:
        return jsonify({"error": "Görev bulunamadı."}), 404
    return jsonify(task.to_dict())


@api_bp.route("/tasks", methods=["POST"])
@api_login_required
def add_task():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title", "")).strip()
    priority = data.get("priority", "medium")

    if not title:
        return jsonify({"error": "'title' alanı zorunlu."}), 400
    if priority not in Task.PRIORITIES:
        return jsonify({"error": "Geçersiz öncelik."}), 400

    task = Task(
        title=title[:120],
        description=str(data.get("description", "")),
        priority=priority,
        user_id=g.user.id,
    )
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201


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
