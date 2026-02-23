"""
DB_HANDLER.py
Centralized database handler for all SQLite interactions in the Contacts Web App backend.
Only this file should import sqlite3.
"""

import sqlite3
from typing import Any, List, Optional

DB_PATH = "contacts.db"

def get_db_connection() -> sqlite3.Connection:
    """Create and return a SQLite database connection."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def create_contacts_table(conn: sqlite3.Connection) -> None:
    conn.execute('''
        CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            first_name TEXT NOT NULL,
            last_name TEXT NOT NULL,
            created_at TEXT DEFAULT (datetime('now')),
            updated_at TEXT DEFAULT (datetime('now'))
        )
    ''')

def create_emails_table(conn: sqlite3.Connection) -> None:
    conn.execute('''
        CREATE TABLE IF NOT EXISTS emails (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            contact_id INTEGER NOT NULL,
            email TEXT NOT NULL,
            UNIQUE(contact_id, email),
            FOREIGN KEY(contact_id) REFERENCES contacts(id) ON DELETE CASCADE
        )
    ''')

def get_contact_by_id(conn: sqlite3.Connection, contact_id: int) -> Optional[Any]:
    cur = conn.cursor()
    cur.execute("SELECT * FROM contacts WHERE id=?", (contact_id,))
    return cur.fetchone()

def get_emails_by_contact(conn: sqlite3.Connection, contact_id: int) -> List[dict]:
    cur = conn.cursor()
    cur.execute("SELECT id, email FROM emails WHERE contact_id=?", (contact_id,))
    return [{"id": row[0], "email": row[1]} for row in cur.fetchall()]

def list_contacts(conn: sqlite3.Connection) -> List[Any]:
    cur = conn.cursor()
    cur.execute("SELECT * FROM contacts ORDER BY last_name, first_name")
    return cur.fetchall()

def insert_contact(conn: sqlite3.Connection, first_name: str, last_name: str, emails: List[str]) -> int:
    cur = conn.cursor()
    cur.execute("INSERT INTO contacts (first_name, last_name) VALUES (?, ?)", (first_name, last_name))
    contact_id = cur.lastrowid
    for email in emails:
        cur.execute("INSERT INTO emails (contact_id, email) VALUES (?, ?)", (contact_id, email))
    conn.commit()
    return contact_id

def update_contact(conn: sqlite3.Connection, contact_id: int, first_name: str, last_name: str, emails: List[str]) -> None:
    cur = conn.cursor()
    cur.execute("UPDATE contacts SET first_name=?, last_name=?, updated_at=datetime('now') WHERE id=?", (first_name, last_name, contact_id))
    cur.execute("DELETE FROM emails WHERE contact_id=?", (contact_id,))
    for email in emails:
        cur.execute("INSERT INTO emails (contact_id, email) VALUES (?, ?)", (contact_id, email))
    conn.commit()

def delete_contact(conn: sqlite3.Connection, contact_id: int) -> None:
    cur = conn.cursor()
    cur.execute("DELETE FROM contacts WHERE id=?", (contact_id,))
    conn.commit()
