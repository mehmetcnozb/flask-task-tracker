"""Kendi yazdığımız dekoratörler.

Giriş kontrolünü her view fonksiyonunda tekrar yazmak yerine
bir dekoratör olarak bir kez yazıp her yerde kullanıyoruz.
"""
from functools import wraps

from flask import flash, g, jsonify, redirect, request, url_for


def login_required(view):
    """HTML sayfaları için: giriş yoksa giriş sayfasına yönlendirir."""
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if g.user is None:
            flash("Bu sayfayı görmek için giriş yapmalısınız.", "warning")
            return redirect(url_for("auth.login", next=request.path))
        return view(*args, **kwargs)

    return wrapped_view


def api_login_required(view):
    """API için: giriş yoksa yönlendirme yerine JSON hata (401) döner."""
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if g.user is None:
            return jsonify({"error": "Giriş yapmanız gerekiyor."}), 401
        return view(*args, **kwargs)

    return wrapped_view
