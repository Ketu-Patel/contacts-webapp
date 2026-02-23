// state.test.js - Unit tests for state.js
import { state, setContacts, setSelectedContactId, setUnsavedChanges } from '../js/state.js';
describe('State', () => {
  it('sets contacts', () => {
    setContacts([{ id: 1 }]);
    expect(state.contacts.length).toBe(1);
  });
  it('sets selected contact id', () => {
    setSelectedContactId(42);
    expect(state.selectedContactId).toBe(42);
  });
  it('sets unsaved changes', () => {
    setUnsavedChanges(true);
    expect(state.unsavedChanges).toBe(true);
  });
});
