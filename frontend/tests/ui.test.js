// ui.test.js - Unit tests for UI logic
import { state, setContacts, setSelectedContactId, setUnsavedChanges } from '../js/state.js';
import * as api from '../js/api.js';
import { renderContactList, renderForm, getFormData, validateForm } from '../js/ui.js';

describe('UI Component', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="root">
        <ul id="contact-list"></ul>
        <div id="sidebar-empty"></div>
        <div id="main-empty"></div>
        <form id="contact-form"></form>
        <input id="first-name" />
        <div id="first-name-error"></div>
        <input id="last-name" />
        <div id="last-name-error"></div>
        <div id="emails-section"></div>
        <div id="emails-error"></div>
        <button id="save-btn"></button>
        <button id="cancel-btn"></button>
        <button id="delete-btn"></button>
        <div id="pagination-controls"></div>
        <input id="search-input" />
      </div>
    `;
    setContacts([]);
    setSelectedContactId(null);
    setUnsavedChanges(false);
  });

  it('renders empty contact list', () => {
    renderContactList();
    expect(document.getElementById('sidebar-empty').style.display).toBe('');
  });

  it('renders contacts in list', () => {
    setContacts([
      { id: 1, first_name: 'A', last_name: 'B', emails: ['a@b.com'] },
      { id: 2, first_name: 'C', last_name: 'D', emails: ['c@d.com'] }
    ]);
    renderContactList();
    const items = document.querySelectorAll('#contact-list li');
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('A B');
  });

  it('renders form with contact data', () => {
    renderForm({ first_name: 'A', last_name: 'B', emails: ['a@b.com'] });
    expect(document.getElementById('first-name').value).toBe('A');
    expect(document.getElementById('last-name').value).toBe('B');
  });

  it('gets form data', () => {
    document.getElementById('first-name').value = 'X';
    document.getElementById('last-name').value = 'Y';
    document.getElementById('emails-section').innerHTML = '<input value="x@y.com">';
    expect(getFormData().first_name).toBe('X');
  });

  it('validates form', () => {
    renderForm({ first_name: '', last_name: '', emails: [''] });
    expect(validateForm()).toBe(false);
    renderForm({ first_name: 'A', last_name: 'B', emails: ['a@b.com'] });
    expect(validateForm()).toBe(true);
  });
});
