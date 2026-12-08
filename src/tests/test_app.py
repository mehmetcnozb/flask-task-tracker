"""Uygulamanın temel senaryolarını test eder.

Çalıştırmak için (src klasöründeyken):
    python -m unittest discover -s tests -v

Flask'ın test_client() özelliği sayesinde sunucuyu başlatmadan
tarayıcı gibi istek gönderebiliyoruz.
"""
import unittest

from app import create_app
from app.extensions import db
from app.models import Task, User
from config import TestConfig


class AppTestCase(unittest.TestCase):
    def setUp(self):
        self.app = create_app(TestConfig)
        self.client = self.app.test_client()

    def tearDown(self):
        with self.app.app_context():
            db.drop_all()

    # --- yardımcılar ---------------------------------------------------------
    def register(self, username="ali", password="sifre123"):
        return self.client.post("/auth/register", data={
            "username": username, "password": password, "password2": password,
        }, follow_redirects=True)

    def login(self, username="ali", password="sifre123"):
        return self.client.post("/auth/login", data={
            "username": username, "password": password,
        }, follow_redirects=True)

    def add_task(self, title="Test görevi", priority="high", due_date=""):
        return self.client.post("/tasks/new", data={
            "title": title, "description": "", "priority": priority, "due_date": due_date,
        }, follow_redirects=True)

    # --- testler -------------------------------------------------------------
    def test_index_page(self):
        r = self.client.get("/")
        self.assertEqual(r.status_code, 200)
        self.assertIn("Bu projede kullanılan Flask özellikleri", r.get_data(as_text=True))

    def test_register_and_login(self):
        r = self.register()
        self.assertIn("Kayıt başarılı", r.get_data(as_text=True))
        r = self.login()
        self.assertIn("Hoş geldin, ali", r.get_data(as_text=True))

    def test_password_is_hashed(self):
        self.register()
        with self.app.app_context():
            user = User.query.filter_by(username="ali").first()
            self.assertNotEqual(user.password_hash, "sifre123")
            self.assertTrue(user.check_password("sifre123"))

    def test_wrong_password(self):
        self.register()
        r = self.login(password="yanlis")
        self.assertIn("hatalı", r.get_data(as_text=True))

    def test_tasks_require_login(self):
        r = self.client.get("/tasks/")
        self.assertEqual(r.status_code, 302)
        self.assertIn("/auth/login", r.headers["Location"])

    def test_task_crud(self):
        self.register()
        self.login()

        # Ekle
        r = self.add_task("Sunumu hazırla", due_date="2030-01-15")
        html = r.get_data(as_text=True)
        self.assertIn("Görev eklendi", html)
        self.assertIn("15.01.2030", html)  # kendi "tarih" filtremiz
        self.assertIn("Yüksek", html)      # kendi "oncelik" filtremiz

        with self.app.app_context():
            task_id = Task.query.first().id

        # Düzenle
        r = self.client.post(f"/tasks/{task_id}/edit", data={
            "title": "Sunumu bitir", "priority": "low", "due_date": "",
        }, follow_redirects=True)
        self.assertIn("Sunumu bitir", r.get_data(as_text=True))

        # Tamamla
        r = self.client.post(f"/tasks/{task_id}/toggle", follow_redirects=True)
        self.assertIn("Görev tamamlandı", r.get_data(as_text=True))

        # Sil
        r = self.client.post(f"/tasks/{task_id}/delete", follow_redirects=True)
        self.assertIn("Görev silindi", r.get_data(as_text=True))
        with self.app.app_context():
            self.assertEqual(Task.query.count(), 0)

    def test_empty_title_rejected(self):
        self.register()
        self.login()
        r = self.add_task(title="   ")
        self.assertIn("boş olamaz", r.get_data(as_text=True))

    def test_filter_and_search(self):
        self.register()
        self.login()
        self.add_task("Elma al")
        self.add_task("Kitap oku")
        r = self.client.get("/tasks/?q=elma")
        html = r.get_data(as_text=True)
        self.assertIn("Elma al", html)
        self.assertNotIn("Kitap oku", html)

    def test_cannot_access_other_users_task(self):
        self.register("ali")
        self.login("ali")
        self.add_task("Ali'nin görevi")
        self.client.get("/auth/logout")

        self.register("veli")
        self.login("veli")
        with self.app.app_context():
            task_id = Task.query.first().id
        r = self.client.get(f"/tasks/{task_id}/edit")
        self.assertEqual(r.status_code, 403)

    def test_404_page(self):
        r = self.client.get("/olmayan-sayfa")
        self.assertEqual(r.status_code, 404)
        self.assertIn("Sayfa bulunamadı", r.get_data(as_text=True))

    def test_api(self):
        # Giriş yokken JSON 401
        r = self.client.get("/api/tasks")
        self.assertEqual(r.status_code, 401)
        self.assertIn("error", r.get_json())

        self.register()
        self.login()

        # JSON ile görev ekle
        r = self.client.post("/api/tasks", json={"title": "API görevi"})
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.get_json()["title"], "API görevi")

        # Listele
        r = self.client.get("/api/tasks")
        self.assertEqual(len(r.get_json()), 1)

        # İstatistik
        r = self.client.get("/api/stats")
        self.assertEqual(r.get_json()["toplam"], 1)

        # Hatalı istek
        r = self.client.post("/api/tasks", json={})
        self.assertEqual(r.status_code, 400)

        # API'de 404 JSON döner
        r = self.client.get("/api/olmayan")
        self.assertEqual(r.status_code, 404)
        self.assertIn("error", r.get_json())


    def test_react_auth_shares_flask_session(self):
        credentials = {"username": "deniz", "password": "ornek-sifre"}
        r = self.client.post("/api/auth/register", json={
            **credentials, "password2": credentials["password"],
        })
        self.assertEqual(r.status_code, 201)
        self.assertIsNone(self.client.get("/api/session").get_json()["user"])

        r = self.client.post("/api/auth/login", json=credentials)
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.get_json()["user"]["username"], "deniz")
        self.assertEqual(self.client.get("/tasks/").status_code, 200)
        self.assertEqual(self.client.post("/api/auth/logout", json={}).status_code, 204)
        self.assertEqual(self.client.get("/api/tasks").status_code, 401)

    def test_react_tasks_edit_only_requested_fields_and_check_ownership(self):
        self.register()
        self.login()
        task = self.client.post("/api/tasks", json={
            "title": "Sunumu hazırla", "priority": "high", "due_date": "2030-01-15",
        }).get_json()
        self.assertEqual(task["due_date"], "2030-01-15")
        url = f"/api/tasks/{task['id']}"

        self.assertEqual(self.client.patch(url, json={"title": " "}).status_code, 400)
        r = self.client.patch(url, json={"is_done": True}).get_json()
        self.assertTrue(r["is_done"])
        self.assertEqual(r["title"], "Sunumu hazırla")
        r = self.client.patch(url, json={"due_date": None, "title": "Sunumu bitir"}).get_json()
        self.assertIsNone(r["due_date"])
        self.assertTrue(r["is_done"])
        self.assertEqual(r["title"], "Sunumu bitir")

        self.client.get("/auth/logout")
        self.register("veli")
        self.login("veli")
        self.assertEqual(self.client.patch(url, json={"is_done": False}).status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
        self.client.get("/auth/logout")
        self.login()
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertEqual(self.client.get("/api/tasks").get_json(), [])


if __name__ == "__main__":
    unittest.main()
