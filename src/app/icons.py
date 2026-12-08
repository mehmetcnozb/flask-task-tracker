"""Basit SVG ikonları.

Dışarıdan ikon kütüphanesi yüklemek yerine kullandığımız birkaç ikonu
kendimiz çizdik. Şablonda {{ icon("plus") }} şeklinde kullanılır.
"""
from markupsafe import Markup

ICONS = {
    "check": "M5 12.5l4.2 4.2L19 7",
    "plus": "M12 5v14M5 12h14",
    "list": "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
    "inbox": "M4 13h4l2 3h4l2-3h4M6 5h12l2 8v6H4v-6z",
    "done": "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8 12.5l2.7 2.7L16 10",
    "logout": "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11",
    "edit": "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4",
    "trash": "M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3",
    "search": "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
    "calendar": "M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
    "code": "M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14",
    "x": "M6 6l12 12M18 6L6 18",
    "arrow-left": "M19 12H5M11 6l-6 6 6 6",
    "flag": "M5 21V4M5 4h11l-2 4 2 4H5",
    "alert": "M12 9v4M12 17h.01M10.3 4.3L2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z",
}


def icon(name, size=18):
    path = ICONS.get(name, "")
    return Markup(
        f'<svg class="icon" width="{size}" height="{size}" viewBox="0 0 24 24" '
        f'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
        f'stroke-linejoin="round" aria-hidden="true"><path d="{path}"/></svg>'
    )
