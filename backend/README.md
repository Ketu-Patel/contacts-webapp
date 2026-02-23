# Contacts Web App Backend

## Tech Stack
- FastAPI
- SQLAlchemy
- SQLite

## Structure
- `app/main.py`: FastAPI entrypoint
- `app/api/`: API routes (to be implemented)
- `app/db/`: Database setup

## Setup
1. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the app:
   ```bash
   uvicorn app.main:app --reload
   ```

## Database
- SQLite file: `contacts.db` (auto-created)
