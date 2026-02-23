from fastapi import APIRouter, HTTPException, status
from typing import List, Any, Optional
from app.db.DB_HANDLER import (
	get_db_connection,
	get_contact_by_id,
	get_emails_by_contact,
	list_contacts as db_list_contacts,
	insert_contact,
	update_contact as db_update_contact,
	delete_contact as db_delete_contact
)
import app.schemas as schemas
from app.ws import manager as ws_manager
import json

router = APIRouter(tags=["contacts"])

def get_contact_dict(row: Any, conn: Any) -> Optional[dict]:
	"""
	Convert a database row to a contact dictionary.
	Args:
		row: SQLite row object.
		conn: SQLite connection.
	Returns:
		Dictionary representing a contact or None.
	"""
	if not row:
		return None
	emails = get_emails_by_contact(conn, row["id"])
	return {
		"id": row["id"],
		"first_name": row["first_name"],
		"last_name": row["last_name"],
		"emails": emails,
		"created_at": row["created_at"],
		"updated_at": row["updated_at"]
	}

@router.get("/", response_model=List[schemas.Contact])
def list_contacts() -> List[dict]:
	"""
	List all contacts, sorted alphabetically.
	Returns:
		List of contact dictionaries.
	"""
	conn = get_db_connection()
	rows = db_list_contacts(conn)
	contacts = [get_contact_dict(row, conn) for row in rows]
	conn.close()
	return contacts

@router.get("/{contact_id}", response_model=schemas.Contact)
def get_contact(contact_id: int) -> dict:
	"""
	Get a contact by ID.
	Args:
		contact_id: ID of the contact.
	Returns:
		Contact dictionary.
	"""
	conn = get_db_connection()
	row = get_contact_by_id(conn, contact_id)
	if not row:
		conn.close()
		raise HTTPException(status_code=404, detail="Contact not found")
	contact = get_contact_dict(row, conn)
	conn.close()
	return contact

@router.post("/", response_model=schemas.Contact, status_code=status.HTTP_201_CREATED)
async def create_contact(contact: schemas.ContactCreate) -> dict:
	"""
	Create a new contact.
	Args:
		contact: ContactCreate schema.
	Returns:
		Created contact dictionary.
	"""
	if not contact.first_name.strip():
		raise HTTPException(status_code=400, detail="First name is required")
	if not contact.last_name.strip():
		raise HTTPException(status_code=400, detail="Last name is required")
	if not contact.emails or len(contact.emails) == 0:
		raise HTTPException(status_code=400, detail="At least one email is required")
	if len(set(contact.emails)) != len(contact.emails):
		raise HTTPException(status_code=400, detail="Duplicate emails are not allowed")
	conn = get_db_connection()
	contact_id = insert_contact(conn, contact.first_name, contact.last_name, contact.emails)
	row = get_contact_by_id(conn, contact_id)
	contact_dict = get_contact_dict(row, conn)
	conn.close()
	# Broadcast create event
	await ws_manager.broadcast(json.dumps({"event": "created", "contact": contact_dict}))
	return contact_dict

@router.put("/{contact_id}", response_model=schemas.Contact)
async def update_contact(contact_id: int, contact: schemas.ContactCreate) -> dict:
	"""
	Update an existing contact.
	Args:
		contact_id: ID of the contact.
		contact: ContactCreate schema.
	Returns:
		Updated contact dictionary.
	"""
	conn = get_db_connection()
	row = get_contact_by_id(conn, contact_id)
	if not row:
		conn.close()
		raise HTTPException(status_code=404, detail="Contact not found")
	if not contact.first_name.strip():
		conn.close()
		raise HTTPException(status_code=400, detail="First name is required")
	if not contact.last_name.strip():
		conn.close()
		raise HTTPException(status_code=400, detail="Last name is required")
	if not contact.emails or len(contact.emails) == 0:
		conn.close()
		raise HTTPException(status_code=400, detail="At least one email is required")
	if len(set(contact.emails)) != len(contact.emails):
		conn.close()
		raise HTTPException(status_code=400, detail="Duplicate emails are not allowed")
	db_update_contact(conn, contact_id, contact.first_name, contact.last_name, contact.emails)
	row = get_contact_by_id(conn, contact_id)
	contact_dict = get_contact_dict(row, conn)
	conn.close()
	# Broadcast update event
	await ws_manager.broadcast(json.dumps({"event": "updated", "contact": contact_dict}))
	return contact_dict

@router.delete("/{contact_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_contact(contact_id: int) -> None:
	"""
	Delete a contact by ID.
	Args:
		contact_id: ID of the contact.
	Returns:
		None
	"""
	conn = get_db_connection()
	row = get_contact_by_id(conn, contact_id)
	if not row:
		conn.close()
		raise HTTPException(status_code=404, detail="Contact not found")
	db_delete_contact(conn, contact_id)
	conn.close()
	# Broadcast delete event
	await ws_manager.broadcast(json.dumps({"event": "deleted", "contact_id": contact_id}))
	return None

