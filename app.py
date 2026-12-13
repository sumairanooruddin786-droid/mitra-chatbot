"""Mitra: a general AI chatbot built with Flask and Groq."""
import os

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request
from groq import Groq

load_dotenv()
app = Flask(__name__)

SYSTEM_PROMPT = ("You are Mitra, a friendly and accurate assistant. Answer clearly and "
                 "briefly, in the user's language. Say so when you are not sure.")
MODES = {"simple": " Explain in very simple words with one example.",
         "detailed": " Give a thorough, step by step answer.",
         "normal": ""}
MAX_HISTORY = 16


def generate_reply(messages, mode):
    client = Groq(api_key=os.environ["GROQ_API_KEY"], timeout=45)
    result = client.chat.completions.create(
        model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
        messages=[{"role": "system", "content": SYSTEM_PROMPT + MODES[mode]}, *messages])
    return result.choices[0].message.content


def valid(message):
    return (isinstance(message, dict) and message.get("role") in ("user", "assistant")
            and isinstance(message.get("content"), str)
            and 0 < len(message["content"].strip()) <= 8000)


def error(text, status):
    return jsonify(error=text), status


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/chat")
def chat():
    data = request.get_json(silent=True)
    data = data if isinstance(data, dict) else {}
    messages, mode = data.get("messages"), data.get("mode", "normal")
    if not isinstance(messages, list) or not messages or not all(map(valid, messages)):
        return error("Send a non-empty, valid message.", 400)
    if mode not in ("simple", "normal", "detailed"):
        return error("Unknown answer style.", 400)
    if not os.getenv("GROQ_API_KEY"):
        return error("GROQ_API_KEY is missing. Add it to the .env file.", 500)
    # Conversation memory: keep only the recent turns so long chats never fail.
    recent = [{"role": m["role"], "content": m["content"]} for m in messages[-MAX_HISTORY:]]
    try:
        return jsonify(response=generate_reply(recent, mode))
    except Exception:
        app.logger.exception("Groq request failed")
        return error("Could not get a reply. Please try again in a minute.", 502)


if __name__ == "__main__":
    app.run()
