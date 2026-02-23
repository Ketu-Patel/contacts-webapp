import os
import sqlite3
import pytest
from app.db.DB_HANDLER import create_contacts_table, create_emails_table, DB_PATH

# Ensure the database exists and is initialized before any tests run
@pytest.fixture(scope="session", autouse=True)
def ensure_db_initialized():
    if not os.path.exists(DB_PATH):
        conn = sqlite3.connect(DB_PATH)
        create_contacts_table(conn)
        create_emails_table(conn)
        conn.close()
    else:
        # Even if DB exists, ensure tables exist
        conn = sqlite3.connect(DB_PATH)
        create_contacts_table(conn)
        create_emails_table(conn)
        conn.close()
