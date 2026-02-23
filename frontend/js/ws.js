// WebSocket client for real-time contact updates
import { state, setContacts, setSelectedContactId } from './state.js';
import { renderContactList } from './ui.js';

const WS_URL = 'http://localhost:8000/ws/contacts';
let ws = null;

export function connectWebSocket() {
  ws = new WebSocket(WS_URL);
  ws.onopen = () => {
    // Optionally: console.log('WebSocket connected');
  };
  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.event === 'created') {
        // Add or update contact in state
        const idx = state.contacts.findIndex(c => c.id === msg.contact.id);
        if (idx === -1) {
          state.contacts.push(msg.contact);
        } else {
          state.contacts[idx] = msg.contact;
        }
        renderContactList();
      } else if (msg.event === 'updated') {
        const idx = state.contacts.findIndex(c => c.id === msg.contact.id);
        if (idx !== -1) {
          state.contacts[idx] = msg.contact;
          renderContactList();
        }
      } else if (msg.event === 'deleted') {
        const idx = state.contacts.findIndex(c => c.id === msg.contact_id);
        if (idx !== -1) {
          state.contacts.splice(idx, 1);
          if (state.selectedContactId === msg.contact_id) {
            setSelectedContactId(state.contacts.length ? state.contacts[0].id : null);
          }
          renderContactList();
        }
      }
    } catch (e) {
      // Ignore malformed messages
    }
  };
  ws.onclose = () => {
    // Try to reconnect after a delay
    setTimeout(connectWebSocket, 2000);
  };
}
