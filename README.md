# 💬 Mitra: AI Chatbot

A web chatbot built with Python, Flask and the Groq API.

## ✨ Features
- AI conversations with memory of recent messages
- Answer styles: simple, normal, detailed
- Chat saved in the browser, downloadable as a text file
- Input validation and error handling
- Pytest tests
- API key kept in `.env`

## 🛠️ Tech Stack
Python, Flask, Groq API, HTML, CSS, JavaScript, Pytest, Vercel

## 📁 Structure
    app.py  test_app.py  requirements.txt  .env.example
    templates/index.html
    static/style.css  static/script.js

## 🚀 Run
    python -m venv venv
    venv\Scripts\activate          # Mac/Linux: source venv/bin/activate
    pip install -r requirements.txt
    copy .env.example .env         # Mac/Linux: cp, then add your Groq key
    python app.py

Open http://127.0.0.1:5000

## 🧪 Test
    pytest -v

## ☁️ Vercel
Import the repository on vercel.com/new, add `GROQ_API_KEY` and `GROQ_MODEL`, then deploy.

## 👩‍💻 Author
Sumaira
