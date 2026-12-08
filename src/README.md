# Görev Takip – Flask Demo Uygulaması

Web Programlama dersi **Ödev 2 – Web Technology Presentation** için hazırlanan, Flask'ın temel özelliklerini kullanan küçük bir görev takip uygulaması.

## Senaryo

1. Kullanıcı **kayıt olur** ve **giriş yapar** (session).
2. Görev **ekler**: başlık, açıklama, öncelik, son tarih.
3. Görevlerini **listeler**, duruma göre **filtreler** ve başlıkta **arar**.
4. Görevi **düzenler**, **tamamlandı** olarak işaretler veya **siler**.
5. Son tarihi geçen görevler kırmızıyla **"Gecikti!"** olarak görünür.
6. Aynı veriye **JSON API** üzerinden de ulaşılabilir (`/api/tasks`, `/api/stats`).
7. Olmayan bir sayfa veya başkasına ait bir görev açılmaya çalışılırsa **özel hata sayfası** görünür.

## Kullanılan Flask özellikleri

| # | Özellik | Nerede? |
|---|---------|---------|
| 1 | **Routing** (dinamik URL, GET/POST) | `app/routes/*.py` → `/tasks/<int:task_id>/edit` |
| 2 | **Jinja2 şablonları** (kalıtım, makro, filtre) | `app/templates/`, `_macros.html`, `app/filters.py` |
| 3 | **Request / Response** (`request.form`, `redirect`, `url_for`, `jsonify`) | `app/routes/tasks.py`, `app/routes/api.py` |
| 4 | **Session ve flash mesajları** | `app/routes/auth.py`, `base.html` |
| 5 | **Blueprints ve application factory** | `app/__init__.py` → `create_app()` |
| 6 | **Hata yönetimi** (`errorhandler` 403/404/500) | `app/errors.py` |
| 7 | **Eklenti (Flask-SQLAlchemy) ve CLI komutları** | `app/models.py`, `app/commands.py` |

Ek olarak `g` nesnesi, `before_app_request`, `context_processor`, kendi `login_required` dekoratörümüz ve Werkzeug ile şifre hash'leme kullanıldı.

## Klasör yapısı

```
src/
├── app/
│   ├── __init__.py        # create_app() – application factory
│   ├── extensions.py      # db = SQLAlchemy()
│   ├── models.py          # User, Task modelleri
│   ├── decorators.py      # login_required, api_login_required
│   ├── errors.py          # 403 / 404 / 500 hata sayfaları
│   ├── filters.py         # Jinja2 filtreleri (tarih, kalan_sure, oncelik) + context processor
│   ├── icons.py           # Şablonlarda kullanılan SVG ikonları
│   ├── commands.py        # flask seed-demo / reset-db komutları
│   ├── routes/
│   │   ├── main.py        # Ana sayfa
│   │   ├── auth.py        # Kayıt, giriş, çıkış
│   │   ├── tasks.py       # Görev CRUD
│   │   └── api.py         # JSON API
│   ├── templates/         # base.html, _macros.html, auth/, tasks/, errors/
│   └── static/            # style.css, app.js (flash kapatma, silme onayı)
├── tests/test_app.py      # 11 adet otomatik test
├── config.py              # Config ve TestConfig
├── run.py                 # Uygulamayı başlatır
└── requirements.txt
```

## Kurulum

Gereksinim: **Python 3.10+**

```powershell
# 1. src klasörüne gir
cd src

# 2. Sanal ortam oluştur ve etkinleştir (Windows PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1
#   macOS / Linux:  source venv/bin/activate

# 3. Bağımlılıkları kur
pip install -r requirements.txt
```

## Çalıştırma

```powershell
# (İsteğe bağlı) Demo kullanıcı ve örnek görevler ekle  ->  demo / demo123
flask --app run seed-demo

# Uygulamayı başlat
python run.py
```

Tarayıcıda aç: **http://127.0.0.1:5000**

Diğer komutlar:

```powershell
flask --app run run --debug      # Flask CLI ile debug modunda başlatma
flask --app run reset-db         # Veritabanını sıfırla
python -m unittest discover -s tests -v   # Testleri çalıştır
```

## Ayarlar

| Ortam değişkeni | Varsayılan | Açıklama |
|-----------------|------------|----------|
| `SECRET_KEY` | `gelistirme-icin-gizli-anahtar` | Session çerezini imzalar. Gerçek ortamda mutlaka değiştirilmeli. |
| `DATABASE_URL` | `sqlite:///src/gorevler.db` | Veritabanı adresi |

Veritabanı (`gorevler.db`) uygulama ilk çalıştığında otomatik oluşturulur.

## API

Tüm uç noktalar giriş yapmış kullanıcı ister. Giriş yoksa `401` döner.

| Metot | Adres | Açıklama |
|-------|-------|----------|
| GET | `/api/tasks` | Kullanıcının tüm görevleri |
| GET | `/api/tasks/<id>` | Tek görev |
| POST | `/api/tasks` | JSON ile görev ekler: `{"title": "...", "priority": "high"}` |
| GET | `/api/stats` | Toplam / açık / tamamlanan / geciken sayıları |

## Not

Bu projenin geliştirilmesinde, ders hocasının izniyle, yapay zekâ asistanından (Claude) destek alınmıştır.
