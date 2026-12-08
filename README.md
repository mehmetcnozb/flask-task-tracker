# Flask – Web Technology Presentation (Ödev 2) · Çalışma Planı

> Bu dosya **çalışma planı ve ilerleme günlüğüdür**. Uygulamanın asıl README'si: [`src/README.md`](src/README.md)

Görev Akışı’nın React arayüzünü çalıştırmak için [kurulum adımlarını](src/README.md#görev-akışı-arayüzü) izleyin.

- **Ders:** Web Programlama
- **Konu:** Flask (Konu No: 2) – https://flask.palletsprojects.com/
- **Son teslim:** eDestek’te ilan edilen tarih ve saat
- **Teslim dosyası:** `11.zip` dosyasının kökünde `Flask_Sunum.pptx` ve `src/` bulunur.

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
11. **Testler:** 13 otomatik Flask testi.
12. **Tarayıcıda denendi:** Giriş, liste, düzenleme, API ve 404 sayfası çalışıyor
13. **README:** `src/README.md` (kurulum, çalıştırma, özellikler, API)
14. **Sunum:** `Flask_Sunum.pptx` 15 slayt ve konuşmacı notları içerir.

## 📋 Kalanlar (bizim yapacaklarımız)

- [ ] Slaytları grup üyeleri arasında paylaştır
- [ ] Prova yap, süre tut (10 dk sunum + 5 dk demo)
- [ ] GitHub deposunun görünürlüğünü Private yap
- [ ] Google Docs konu listesinde Grup 11 için Flask’ın konu numarasının 2 olarak kayıtlı olduğunu doğrula
- [ ] eDestek'e yükle (grupta tek kişi yükler)

## 🎬 Demo akışı (5 dk)

[Beş dakikalık sunum demosu](src/README.md#beş-dakikalık-sunum-demosu)
