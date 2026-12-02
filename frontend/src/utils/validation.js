export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const isValidPhone = (phone) => /^\d{10}$/.test(phone);
export const isNotEmpty = (value) => value !== null && value !== undefined && String(value).trim().length > 0;
