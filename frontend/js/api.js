// API abstraction layer for contacts web app
const API_BASE = 'http://localhost:8000';

export async function fetchContacts() {
	const res = await fetch(`${API_BASE}/contacts/`);
	if (!res.ok) throw new Error('Failed to fetch contacts');
	return res.json();
}

export async function fetchContact(id) {
	const res = await fetch(`${API_BASE}/contacts/${id}`);
	if (!res.ok) throw new Error('Failed to fetch contact');
	return res.json();
}

export async function createContact(data) {
	const res = await fetch(`${API_BASE}/contacts/`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(data)
	});
	if (!res.ok) throw await res.json();
	return res.json();
}

export async function updateContact(id, data) {
	const res = await fetch(`${API_BASE}/contacts/${id}`, {
		method: 'PUT',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(data)
	});
	if (!res.ok) throw await res.json();
	return res.json();
}

export async function deleteContact(id) {
	const res = await fetch(`${API_BASE}/contacts/${id}`, {
		method: 'DELETE'
	});
	if (!res.ok && res.status !== 204) throw new Error('Failed to delete contact');
}
