# Flask – Web Technology Presentation (Ödev 2) · Çalışma Planı

> Bu dosya **çalışma planı ve ilerleme günlüğüdür**. Uygulamanın asıl README'si: [`src/README.md`](src/README.md)

- **Ders:** Web Programlama
- **Konu:** Flask (Konu No: 2) – https://flask.palletsprojects.com/
- **Son teslim:** 9 Aralık, 23:59 (eDestek)
- **Teslim dosyası:** `grupNo.zip` → içinde `Flask_Sunum.pptx` + `src/` klasörü

---

## ✅ Yaptıklarımız

1. **Ödev dokümanını inceledik** ve istenenleri çıkardık (10 dk sunum + 5 dk demo, en az 5 özellik, analitik tablo, README).
2. **Kurulum:** `venv` sanal ortamı oluşturuldu, Flask 3.1.3 ve Flask-SQLAlchemy 3.1.1 kuruldu, `requirements.txt` oluşturuldu.
3. **Application factory:** `src/app/__init__.py` içinde `create_app()` yazıldı, ayarlar `config.py` dosyasına alındı.
4. **Veritabanı modelleri:** `User` (şifre hash'li) ve `Task` (başlık, açıklama, öncelik, son tarih, durum).
5. **Blueprint'ler:**
   - `main`: ana sayfa
   - `auth`: kayıt, giriş, çıkış (session)
   - `tasks`: görev listeleme, filtreleme, arama, ekleme, düzenleme, tamamlama, silme
   - `api`: JSON uç noktaları (`/api/tasks`, `/api/stats`)
6. **Kendi dekoratörümüz:** `login_required` ve `api_login_required`
7. **Hata sayfaları:** 403, 404 ve 500 için özel sayfa (API'de JSON)
8. **Jinja2:** `base.html` kalıtımı, `_macros.html` makroları, `tarih` ve `oncelik` filtreleri, context processor
9. **CLI komutları:** `flask --app run seed-demo` (demo verisi) ve `reset-db`
10. **CSS:** Sade ve mobil uyumlu tasarım
11. **Testler:** 11 otomatik test yazıldı, **hepsi geçti** ✅
12. **Tarayıcıda denendi:** Giriş, liste, düzenleme, API ve 404 sayfası çalışıyor
13. **README:** `src/README.md` (kurulum, çalıştırma, özellikler, API)
14. **Sunum:** `Flask_Sunum.pptx` hazırlandı (14 slayt, konuşmacı notlarıyla)

## 📋 Kalanlar (bizim yapacaklarımız)

- [ ] Sunumdaki **grup numarası** ve **isimleri** doldur (1. slayt)
- [ ] Slaytları grup üyeleri arasında paylaştır
- [ ] Prova yap, süre tut (10 dk sunum + 5 dk demo)
- [ ] Teslimden önce `src/gorevler.db` dosyasını sil (uygulama yeniden oluşturur)
- [ ] `grupNo.zip` oluştur → `Flask_Sunum.pptx` + `src/` (`venv` klasörünü **koyma**)
- [ ] eDestek'e yükle (grupta tek kişi yükler)

## 🎬 Demo akışı (5 dk)

1. `flask --app run seed-demo`, ardından `python run.py`
2. Ana sayfa → kullanılan özellikler listesi
3. Yeni kullanıcı **kayıt ol**, sonra **giriş yap** (flash mesajı)
4. Görev **ekle** → boş başlıkla dene (hata mesajı)
5. **Filtrele** (Açık / Tamamlanan) ve **ara**
6. **Düzenle**, **tamamla**, **sil**
7. `demo / demo123` ile gir → kırmızı "Gecikti!" görevi
8. `/api/tasks` ve `/api/stats` → JSON
9. `/tasks/999/edit` → özel 404 sayfası
