from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.contacts import router as contacts_router
from app.ws import router as ws_router

app = FastAPI(
	title="Contacts Web App API",
	description="REST API for managing contacts and emails. See /docs for OpenAPI UI.",
	version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(contacts_router, prefix="/contacts")
app.include_router(ws_router)
