// State management for contacts web app
export const state = {
	contacts: [],
	selectedContactId: null,
	unsavedChanges: false,
};

export function setContacts(contacts) {
	state.contacts = contacts;
}

export function setSelectedContactId(id) {
	state.selectedContactId = id;
}

export function setUnsavedChanges(flag) {
	state.unsavedChanges = flag;
}
