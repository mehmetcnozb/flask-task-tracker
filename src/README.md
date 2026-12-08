# Görev Akışı – Flask Demo Uygulaması

Web Programlama dersi **Ödev 2 – Web Technology Presentation** için hazırlanan, Flask'ın temel özelliklerini kullanan küçük bir görev takip uygulaması.

## Görev Akışı arayüzü

Türkçe tanıtım sitesi ve görev paneli `frontend/` klasöründedir. `frontend/src/components/landing` tanıtım bölümlerini, `frontend/src/components/tasks` panel bileşenlerini, `frontend/src/pages` ekranları, `frontend/src/lib` ise görev modeli ve API bağlantısını içerir.

Teslim paketi derlenmiş arayüzü içerir. Depoyu GitHub’dan klonladıysanız önce aşağıdaki React derleme adımlarını uygulayın. Windows PowerShell’de proje kökünden Flask’ı başlatın.

```powershell
cd src
python -m venv .venv
$gorevAkisiPython = if (Test-Path '.\.venv\Scripts\python.exe') { '.\.venv\Scripts\python.exe' } else { '.\.venv\bin\python.exe' }
& $gorevAkisiPython -m pip install -r requirements.txt
& $gorevAkisiPython -m flask --app run run
```

[Görev Akışı’nı açın](http://127.0.0.1:5000). **Demoyu aç** tarayıcıya kayıt yapan örnek görev panelini açar. **Hesap oluştur** ve **Giriş yap** işlemleri Flask oturumu ve mevcut SQLite veritabanıyla çalışır. [Flask sunum sayfası](http://127.0.0.1:5000/flask-demo) ve eski görev yolları da kullanılabilir.

React arayüzünü derlemek için Node.js 22.12+ ile proje kökünden çalıştırın.

```powershell
cd src/frontend
npm ci
npm run build
```

Geliştirme sırasında Flask çalışırken `npm run dev` ile frontend’i açabilirsiniz. Vite, API isteklerini Flask’ın 5000 numaralı yerel portuna iletir.

## Senaryo

1. Kullanıcı **kayıt olur** ve **giriş yapar** (session).
2. Görev **ekler**: başlık, açıklama, öncelik, son tarih.
3. Görevlerini **listeler**, duruma göre **filtreler** ve başlıkta ya da açıklamada **arar**.
4. Görevi **düzenler**, **tamamlandı** olarak işaretler veya **siler**. Başarıyla kaydedilen tamamlanma işlemi, baloncuk animasyonuyla görünür.
5. Son tarihi geçen görevler kırmızıyla **"Gecikti!"** olarak görünür.
6. Aynı veriye **JSON API** üzerinden de ulaşılabilir (`/api/tasks`, `/api/stats`).
7. Olmayan bir sayfa veya başkasına ait bir görev açılmaya çalışılırsa **özel hata sayfası** görünür.

## Beş dakikalık sunum demosu

Sunumdan önce Flask’ı başlatın. Örnek kullanıcı ve gecikmiş görevler için aynı Python ortamında `python -m flask --app run seed-demo` komutunu çalıştırın. Örnek hesabın kullanıcı adı `demo`, şifresi `demo123`.

1. **İlk dakika.** `/giris` üzerinden örnek hesapla oturum açın. `/panel` ekranında açık ve geciken görevleri gösterin.
2. **İkinci dakika.** Önceliği ve son tarihi olan bir görev ekleyin. Başlığa göre arayın ve tamamlayın. Tamamlananlar filtresinde görevi gösterin.
3. **Üçüncü dakika.** `/tasks/` üzerinde aynı hesabın Jinja2 görev listesini açın. Bir görevi düzenleyin ve Flask’ın tek seferlik bildirimini gösterin.
4. **Son iki dakika.** `/api/tasks` ve `/api/stats` yanıtlarını açın. `/tasks/999999/edit` ile 404 sayfasını gösterin. `create_app()` içinde giriş, görev ve API Blueprint’lerinin nerede kaydedildiğini gösterin.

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
├── frontend/              # React kaynak kodu ve derlenmiş arayüz
├── tests/test_app.py      # 13 otomatik Flask testi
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

Görev ve özet uç noktaları Flask oturumu gerektirir. Giriş yapılmadığında `401` döner.

| Metot | Adres | Açıklama |
|-------|-------|----------|
| GET | `/api/tasks` | Kullanıcının tüm görevleri |
| GET | `/api/tasks/<id>` | Tek görev |
| POST | `/api/tasks` | Başlık, açıklama, öncelik ve isteğe bağlı son tarihle görev ekler |
| PATCH | `/api/tasks/<id>` | Görev alanlarını veya tamamlanma durumunu günceller |
| DELETE | `/api/tasks/<id>` | Görevi siler |
| GET | `/api/stats` | Toplam / açık / tamamlanan / geciken sayıları |

React arayüzü `GET /api/session` ile oturumu okur. Kayıt, giriş ve çıkış için sırasıyla `POST /api/auth/register`, `POST /api/auth/login` ve `POST /api/auth/logout` uç noktalarını kullanır.

## Not

Ekip, ders hocasının izniyle Flask uygulamasını geliştirirken Claude’dan, React arayüzünü ve etkileşimlerini geliştirirken Lovable ve Codex’ten destek aldı.
