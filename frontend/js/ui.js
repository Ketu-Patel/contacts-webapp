// ================= IMPORTS =================
import * as api from './api.js';
import { state, setContacts, setSelectedContactId, setUnsavedChanges } from './state.js';
import { validateName, validateEmails } from './validation.js';
import { connectWebSocket } from './ws.js';

// ================= DOM GETTERS =================
const contactListEl = () => document.getElementById('contact-list');
const sidebarEmptyEl = () => document.getElementById('sidebar-empty');
const mainEmptyEl = () => document.getElementById('main-empty');
const formEl = () => document.getElementById('contact-form');
const firstNameInput = () => document.getElementById('first-name');
const lastNameInput = () => document.getElementById('last-name');
const emailsSectionEl = () => document.getElementById('emails-section');
const getAddEmailBtn = () => document.getElementById('add-email-btn');
const getAddContactBtn = () => document.getElementById('add-contact-btn');
const getSaveBtn = () => document.getElementById('save-btn');
const getCancelBtn = () => document.getElementById('cancel-btn');
const getDeleteBtn = () => document.getElementById('delete-btn');
const searchInputEl = () => document.getElementById('search-input');
const paginationControlsEl = () => document.getElementById('pagination-controls');
const darkToggle = document.getElementById('dark-mode-toggle');

// ================= STATE =================
let emailInputs = [];
let searchTerm = '';
let currentPage = 1;
const PAGE_SIZE = 10;

// ================= DARK MODE =================
function setDarkMode(on) {
    document.body.classList.toggle('dark', on);
    if (on) {
        localStorage.setItem('darkMode', '1');
        if (darkToggle) darkToggle.textContent = '☀️';
    } else {
        localStorage.removeItem('darkMode');
        if (darkToggle) darkToggle.textContent = '🌙';
    }
}

if (darkToggle) {
    darkToggle.onclick = () => setDarkMode(!document.body.classList.contains('dark'));
}

if (localStorage.getItem('darkMode')) setDarkMode(true);

// ================= EMAIL RENDER =================
function renderEmails(emails) {
    const section = emailsSectionEl();
    if (!section) return;

    section.innerHTML = '';
    emailInputs = [];

    emails.forEach((email, idx) => {
        const row = document.createElement('div');
        row.className = 'email-row';

        const input = document.createElement('input');
        input.type = 'email';
        input.value = email || '';
        input.required = true;
        input.className = 'email-input';
        input.placeholder = 'Enter email';
        input.oninput = () => {
            setUnsavedChanges(true);
            validateForm();
        };
        emailInputs.push(input);
        row.appendChild(input);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-email-btn';
        removeBtn.innerHTML = '&times;';
        removeBtn.onclick = () => {
            emails.splice(idx, 1);
            renderEmails(emails);
            setUnsavedChanges(true);
            validateForm();
        };
        row.appendChild(removeBtn);

        section.appendChild(row);
    });
}

// ================= HELPERS =================
function debounce(fn, delay = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    };
}

function getFilteredContacts() {
    if (!searchTerm) return state.contacts;

    const term = searchTerm.toLowerCase();

    return state.contacts.filter(c =>
        c.first_name.toLowerCase().includes(term) ||
        c.last_name.toLowerCase().includes(term) ||
        (c.emails && c.emails.some(e => (e.email || e).toLowerCase().includes(term)))
    );
}

function getPagedContacts(filtered) {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
}

// ================= RENDER CONTACT LIST =================
export function renderContactList() {
    const filtered = getFilteredContacts();
    const paged = getPagedContacts(filtered);

    const list = contactListEl();
    const sidebar = sidebarEmptyEl();
    const pagination = paginationControlsEl();

    if (list) list.innerHTML = '';

    if (!filtered.length) {
        if (sidebar) sidebar.style.display = '';
        if (pagination) pagination.innerHTML = '';
        return;
    }

    if (sidebar) sidebar.style.display = 'none';

    paged.forEach(contact => {
        const li = document.createElement('li');
        li.className = contact.id === state.selectedContactId ? 'selected' : '';
        li.onclick = () => selectContact(contact.id);
        li.textContent = `${contact.first_name} ${contact.last_name}`;
        if (list) list.appendChild(li);
    });

    renderPagination(filtered.length);
}

function renderPagination(total) {
    const totalPages = Math.ceil(total / PAGE_SIZE);
    const pagination = paginationControlsEl();
    if (!pagination) return;

    pagination.innerHTML = '';
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        btn.disabled = i === currentPage;
        btn.onclick = () => {
            currentPage = i;
            renderContactList();
        };
        pagination.appendChild(btn);
    }
}

// ================= FORM =================
export function renderForm(contact) {
    const form = formEl();
    const mainEmpty = mainEmptyEl();
    const firstName = firstNameInput();
    const lastName = lastNameInput();

    if (!form || !mainEmpty || !firstName || !lastName) return;

    if (!contact) {
        form.style.display = 'none';
        mainEmpty.style.display = '';
        return;
    }

    form.style.display = '';
    mainEmpty.style.display = 'none';

    firstName.value = contact.first_name || '';
    lastName.value = contact.last_name || '';

    const emails = contact.emails ? contact.emails.map(e => e.email || e) : [''];
    renderEmails(emails);

    setUnsavedChanges(false);
    validateForm();
}

export function getFormData() {
    return {
        first_name: firstNameInput()?.value.trim() || '',
        last_name: lastNameInput()?.value.trim() || '',
        emails: emailInputs.map(i => i.value.trim()).filter(Boolean),
    };
}

export function validateForm() {
    const data = getFormData();
    let valid = true;

    if (!validateName(data.first_name)) valid = false;
    if (!validateName(data.last_name)) valid = false;
    if (validateEmails(data.emails)) valid = false;

    const save = getSaveBtn();
    if (save) save.disabled = !valid;

    return valid;
}

// ================= DATA LOADING =================
async function loadContacts() {
    try {
        const contacts = await api.fetchContacts();
        setContacts(contacts);
        renderContactList();

        if (contacts.length) {
            const selected = contacts[0].id;
            setSelectedContactId(selected);
            loadContact(selected);
        } else {
            setSelectedContactId(null);
            renderForm(null);
        }
    } catch {
        alert('Failed to load contacts');
    }
}

async function loadContact(id) {
    try {
        const contact = await api.fetchContact(id);
        renderForm(contact);
    } catch {
        alert('Failed to load contact');
    }
}

function selectContact(id) {
    if (state.unsavedChanges && !confirm('Discard unsaved changes?')) return;
    setSelectedContactId(id);
    loadContact(id);
}

// ================= INITIALIZATION =================
window.addEventListener('DOMContentLoaded', () => {
    loadContacts();
    connectWebSocket();

    const addBtn = getAddContactBtn();
    if (addBtn) {
        addBtn.onclick = () => {
            setSelectedContactId(null);
            renderForm({ first_name: '', last_name: '', emails: [''] });
            firstNameInput()?.focus();
        };
    }

    const addEmailBtn = getAddEmailBtn();
    if (addEmailBtn) {
        addEmailBtn.onclick = () => {
            const emails = emailInputs.map(i => i.value.trim());
            emails.push('');
            renderEmails(emails);
            setUnsavedChanges(true);
        };
    }

    const form = formEl();
    if (form) {
        form.oninput = () => {
            setUnsavedChanges(true);
            validateForm();
        };

        form.onsubmit = async e => {
            e.preventDefault();
            if (!validateForm()) return;

            const data = getFormData();

            try {
                if (state.selectedContactId) {
                    await api.updateContact(state.selectedContactId, data);
                } else {
                    await api.createContact(data);
                }

                await loadContacts();
                setUnsavedChanges(false);
            } catch {
                alert('Failed to save contact');
            }
        };
    }

    const deleteBtn = getDeleteBtn();
    if (deleteBtn) {
        deleteBtn.onclick = async () => {
            if (!state.selectedContactId) return;
            if (!confirm('Delete this contact?')) return;

            try {
                await api.deleteContact(state.selectedContactId);
                await loadContacts();
            } catch {
                alert('Failed to delete contact');
            }
        };
    }

    const search = searchInputEl();
    if (search) {
        search.addEventListener('input', debounce(e => {
            searchTerm = e.target.value;
            currentPage = 1;
            renderContactList();
        }));
    }
});