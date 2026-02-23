// Validation logic for contacts web app

export function validateName(name) {
	return !!(name && name.trim().length > 0);
}

export function validateEmail(email) {
	// Simple email regex
	return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
}

export function validateEmails(emails) {
	if (!emails || emails.length === 0) return 'At least one email is required';
	const seen = new Set();
	for (const email of emails) {
		if (!validateEmail(email)) return 'Invalid email format';
		if (seen.has(email)) return 'Duplicate emails are not allowed';
		seen.add(email);
	}
	return null;
}
