"""Özel hata sayfaları (@app.errorhandler).

Flask'ın varsayılan sade hata sayfası yerine kendi şablonumuzu gösteriyoruz.
İstek /api/ ile başlıyorsa HTML yerine JSON hata dönüyoruz.
"""
from flask import jsonify, render_template, request

ERROR_MESSAGES = {
    403: ("Erişim engellendi", "Bu göreve erişim yetkiniz yok."),
    404: ("Sayfa bulunamadı", "Aradığınız sayfa ya da görev mevcut değil."),
    500: ("Sunucu hatası", "Beklenmeyen bir hata oluştu, lütfen tekrar deneyin."),
}


def _error_response(code):
    title, message = ERROR_MESSAGES[code]
    if request.path.startswith("/api/"):
        return jsonify({"error": message}), code
    return render_template(
        "errors/error.html", code=code, title=title, message=message
    ), code


def register_error_handlers(app):
    # Aynı fonksiyonu üç hata kodu için kaydediyoruz (tekrarı önlemek için)
    for code in ERROR_MESSAGES:
        app.register_error_handler(code, lambda e, c=code: _error_response(c))
