"""
Seed script for Contacts Web App (backend/seed_contacts.py)
Populates the database with sample contacts and emails.
"""
from app.db.DB_HANDLER import get_db_connection, insert_contact

SAMPLE_CONTACTS = [
    {
        "first_name": "Alice",
        "last_name": "Smith",
        "emails": ["alice@example.com", "asmith@work.com"]
    },
    {
        "first_name": "Bob",
        "last_name": "Johnson",
        "emails": ["bob.johnson@gmail.com"]
    },
    {
        "first_name": "Carol",
        "last_name": "Williams",
        "emails": ["carol@williams.org", "cwilliams@yahoo.com"]
    },
    {
        "first_name": "David",
        "last_name": "Brown",
        "emails": ["david.brown@company.com"]
    },
]

def seed():
    conn = get_db_connection()
    for c in SAMPLE_CONTACTS:
        insert_contact(conn, c["first_name"], c["last_name"], c["emails"])
    conn.close()
    print("Seeded sample contacts.")

if __name__ == "__main__":
    seed()
