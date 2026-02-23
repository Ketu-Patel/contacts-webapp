// validation.test.js - Unit tests for validation.js
import { validateName, validateEmail, validateEmails } from '../js/validation.js';
describe('Validation', () => {
  it('validates name', () => {
    expect(validateName('A')).toBe(true);
    expect(validateName('')).toBe(false);
  });
  it('validates email format', () => {
    expect(validateEmail('a@b.com')).toBe(true);
    expect(validateEmail('bad')).toBe(false);
  });
  it('validates emails array', () => {
    expect(validateEmails(['a@b.com'])).toBe(null);
    expect(validateEmails([])).toMatch(/required/);
    expect(validateEmails(['bad'])).toMatch(/Invalid/);
    expect(validateEmails(['a@b.com', 'a@b.com'])).toMatch(/Duplicate/);
  });
});
