from flask import Flask, request, redirect, url_for
import psycopg2
import os
import time
from html import escape

app = Flask(__name__)


def get_db():
    """Connect to PostgreSQL, retrying until the DB container is ready."""
    for i in range(10):
        try:
            return psycopg2.connect(
                host=os.environ.get("DB_HOST", "db"),
                database=os.environ.get("DB_NAME", "appdb"),
                user=os.environ.get("DB_USER", "appuser"),
                password=os.environ.get("DB_PASS", "apppass"),
            )
        except psycopg2.OperationalError:
            print(f"Database not ready, retrying ({i + 1}/10)...")
            time.sleep(2)
    raise Exception("Could not connect to database after 10 attempts")


def init_db():
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        """CREATE TABLE IF NOT EXISTS messages (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            message TEXT NOT NULL,
            ts TIMESTAMP DEFAULT NOW()
        )"""
    )
    conn.commit()
    cur.close()
    conn.close()


PAGE_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Docker Guestbook</title>
  <style>
    body {{
      font-family: -apple-system, Segoe UI, Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      margin: 0;
      padding: 40px 20px;
    }}
    .container {{ max-width: 640px; margin: 0 auto; }}
    h1 {{ text-align: center; color: #38bdf8; margin-bottom: 4px; }}
    .subtitle {{ text-align: center; color: #94a3b8; font-size: 14px; margin-bottom: 30px; }}
    form {{
      background: #1e293b;
      padding: 20px;
      border-radius: 10px;
      margin-bottom: 30px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
    }}
    input, textarea {{
      width: 100%;
      box-sizing: border-box;
      padding: 10px;
      margin-bottom: 12px;
      border-radius: 6px;
      border: 1px solid #334155;
      background: #0f172a;
      color: #e2e8f0;
      font-size: 14px;
    }}
    textarea {{ resize: vertical; min-height: 70px; }}
    button {{
      background: #38bdf8;
      color: #0f172a;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      font-weight: bold;
      cursor: pointer;
      width: 100%;
    }}
    button:hover {{ background: #0ea5e9; }}
    .entry {{
      background: #1e293b;
      padding: 14px 18px;
      border-radius: 8px;
      margin-bottom: 12px;
      border-left: 4px solid #38bdf8;
    }}
    .entry .name {{ font-weight: bold; color: #38bdf8; }}
    .entry .ts {{ float: right; color: #64748b; font-size: 12px; }}
    .entry .msg {{ margin-top: 6px; color: #cbd5e1; }}
    .empty {{ text-align: center; color: #64748b; padding: 30px; }}
    footer {{ text-align: center; margin-top: 40px; color: #475569; font-size: 12px; }}
  </style>
</head>
<body>
  <div class="container">
    <h1>Docker Guestbook</h1>
    <div class="subtitle">CCS3308 - Flask + PostgreSQL + Docker Volume Demo</div>

    <form method="POST" action="/add">
      <input type="text" name="name" placeholder="Your name" required maxlength="50">
      <textarea name="message" placeholder="Leave a message..." required maxlength="300"></textarea>
      <button type="submit">Post Message</button>
    </form>

    {entries_html}

    <footer>{count} message(s) stored in PostgreSQL - persisted via Docker volume</footer>
  </div>
</body>
</html>
"""

ENTRY_TEMPLATE = """
<div class="entry">
  <span class="ts">{ts}</span>
  <span class="name">{name}</span>
  <div class="msg">{message}</div>
</div>
"""


@app.route("/")
def home():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT name, message, ts FROM messages ORDER BY id DESC")
    rows = cur.fetchall()
    cur.close()
    conn.close()

    if rows:
        entries_html = "".join(
            ENTRY_TEMPLATE.format(
                name=escape(name),
                message=escape(message),
                ts=ts.strftime("%d %b %Y, %H:%M"),
            )
            for name, message, ts in rows
        )
    else:
        entries_html = '<div class="empty">No messages yet. Be the first to post!</div>'

    return PAGE_TEMPLATE.format(entries_html=entries_html, count=len(rows))


@app.route("/add", methods=["POST"])
def add():
    name = request.form.get("name", "").strip()
    message = request.form.get("message", "").strip()
    if name and message:
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO messages (name, message) VALUES (%s, %s)", (name, message)
        )
        conn.commit()
        cur.close()
        conn.close()
    return redirect(url_for("home"))


if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=5000)
