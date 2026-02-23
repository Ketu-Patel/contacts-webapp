from .DB_HANDLER import get_db_connection, create_contacts_table, create_emails_table

def initialize_database() -> None:
    """
    Initialize the SQLite database and create required tables.
    """
    conn = get_db_connection()
    create_contacts_table(conn)
    create_emails_table(conn)
    conn.close()

if __name__ == "__main__":
    initialize_database()
