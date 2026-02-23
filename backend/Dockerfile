# Dockerfile for FastAPI Contacts Web App Backend
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

# Expose port 8000 for FastAPI
EXPOSE 8000

# Create database if not exists
RUN python -m app.db.init_db

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
