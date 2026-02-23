# Contacts / Address Book Web App

## Project Overview
A full-stack contacts/address book web application with a FastAPI backend (SQLite) and a vanilla JavaScript frontend. No authentication required. See PROJECT_SPECS.md for full requirements.

---

## How to Run the Project

### 1. Backend (FastAPI + SQLite)

#### Setup
1. Open a terminal and navigate to `backend/`:
	```sh
	cd backend
	```
2. (Recommended) Create and activate a Python virtual environment:
	```sh
	python -m venv venv
	# On Windows:
	venv\Scripts\activate
	# On Mac/Linux:
	source venv/bin/activate
	```
3. Install dependencies:
	```sh
	pip install -r requirements.txt
	```
4. Initialize the database (creates `contacts.db`):
	```sh
	python -m app.db.init_db
	```
5. Start the FastAPI server:
	```sh
	uvicorn app.main:app --reload
	```
	The API will be available at [http://localhost:8000](http://localhost:8000)

---

### 2. Frontend (Vanilla JS)

1. Open `frontend/index.html` in your browser.
	- For local API calls, ensure the backend is running.
	- If you want to serve the frontend with a local server (for CORS or static file reasons), you can use:
	  ```sh
	  cd frontend
	  python -m http.server 8080
	  ```
	  Then visit [http://localhost:8080](http://localhost:8080)

---

## Folder Structure

- `backend/` — FastAPI app, database, models, API, etc.
- `frontend/` — HTML, CSS, JS (no frameworks)
- `PROJECT_SPECS.md` — Full project requirements

---

## API Endpoints
- `GET    /contacts`
- `GET    /contacts/{id}`
- `POST   /contacts`
- `PUT    /contacts/{id}`
- `DELETE /contacts/{id}`

---

## Notes
- No authentication (app opens directly to contact list)