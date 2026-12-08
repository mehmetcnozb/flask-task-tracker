"""Uygulamayı başlatan dosya.

Çalıştırmak için:
    python run.py
ya da
    flask --app run run --debug
"""
from app import create_app

app = create_app()

if __name__ == "__main__":
    app.run(debug=True)
