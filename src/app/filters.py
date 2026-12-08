"""Şablon yardımcıları: kendi Jinja2 filtrelerimiz ve context processor.

Filtre şablonda {{ task.due_date | tarih }} gibi kullanılır.
"""
from datetime import date

from flask import g

from .icons import icon
from .models import Task

AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz",
         "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]


def tarih(value):
    """date nesnesini 09.12.2026 biçiminde gösterir."""
    if value is None:
        return "-"
    return value.strftime("%d.%m.%Y")


def uzun_tarih(value):
    """9 Aralık 2026, Çarşamba"""
    return f"{value.day} {AYLAR[value.month - 1]} {value.year}, {GUNLER[value.weekday()]}"


def kalan_sure(value):
    """Son tarihe göre kısa ve okunur bir metin: 'Bugün', '3 gün kaldı', '2 gün gecikti'."""
    if value is None:
        return ""
    fark = (value - date.today()).days
    if fark == 0:
        return "Bugün"
    if fark == 1:
        return "Yarın"
    if fark == -1:
        return "Dün"
    if fark < 0:
        return f"{-fark} gün gecikti"
    if fark <= 7:
        return f"{fark} gün kaldı"
    return tarih(value)


def oncelik(value):
    """'high' -> 'Yüksek' gibi Türkçe karşılığını döner."""
    return Task.PRIORITIES.get(value, value)


def register_filters(app):
    app.add_template_filter(tarih, "tarih")
    app.add_template_filter(uzun_tarih, "uzun_tarih")
    app.add_template_filter(kalan_sure, "kalan_sure")
    app.add_template_filter(oncelik, "oncelik")
    app.add_template_global(icon, "icon")

    # Context processor: buradaki değişkenler TÜM şablonlarda otomatik kullanılabilir
    @app.context_processor
    def inject_globals():
        data = {"priorities": Task.PRIORITIES, "today": date.today()}
        user = g.get("user")
        if user:
            tasks = user.tasks
            data["nav_counts"] = {
                "tumu": len(tasks),
                "acik": sum(1 for t in tasks if not t.is_done),
                "bitti": sum(1 for t in tasks if t.is_done),
            }
        return data
