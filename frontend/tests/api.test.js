// api.test.js - Unit tests for API abstraction
import * as api from '../js/api.js';

global.fetch = jest.fn();

describe('API', () => {
  afterEach(() => { fetch.mockClear(); });

  it('fetches contacts', async () => {
    fetch.mockResolvedValueOnce({ ok: true, json: async () => [{ id: 1 }] });
    const contacts = await api.fetchContacts();
    expect(contacts[0].id).toBe(1);
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/contacts/'));
  });

  it('fetches contact by id', async () => {
    fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ id: 2 }) });
    const contact = await api.fetchContact(2);
    expect(contact.id).toBe(2);
  });

  it('creates contact', async () => {
    fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ id: 3 }) });
    const contact = await api.createContact({ first_name: 'A', last_name: 'B', emails: ['a@b.com'] });
    expect(contact.id).toBe(3);
  });

  it('updates contact', async () => {
    fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ id: 4 }) });
    const contact = await api.updateContact(4, { first_name: 'C', last_name: 'D', emails: ['c@d.com'] });
    expect(contact.id).toBe(4);
  });

  it('deletes contact', async () => {
    fetch.mockResolvedValueOnce({ ok: true, status: 204 });
    await expect(api.deleteContact(5)).resolves.toBeUndefined();
  });
});
