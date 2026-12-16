// Pure validation functions. No DOM, no network: the browser and the server both import these.
// Each returns { valid, errors, values } where `values` is the cleaned-up input.
import { STATUSES } from './status.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PH_MOBILE_RE = /^09\d{9}$/;

const text = (value) => (typeof value === 'string' ? value.trim() : '');

/** Parses 'YYYY-MM-DD' into a local Date, or null if it is not a real calendar date. */
export function parseISODate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}

/** Whole years between a birthdate ('YYYY-MM-DD') and today. */
export function calculateAge(birthdate, today = new Date()) {
  const born = parseISODate(birthdate);
  if (!born) return null;
  let age = today.getFullYear() - born.getFullYear();
  const hadBirthday =
    today.getMonth() > born.getMonth() ||
    (today.getMonth() === born.getMonth() && today.getDate() >= born.getDate());
  if (!hadBirthday) age -= 1;
  return age;
}

export function validateLogin(data = {}) {
  const values = { email: text(data.email).toLowerCase(), password: typeof data.password === 'string' ? data.password : '' };
  const errors = {};
  if (!EMAIL_RE.test(values.email)) errors.email = 'Enter a valid email address.';
  if (!values.password) errors.password = 'Enter your password.';
  return { valid: Object.keys(errors).length === 0, errors, values };
}

export function validateRegistration(data = {}, today = new Date()) {
  const values = {
    fullName: text(data.fullName),
    email: text(data.email).toLowerCase(),
    password: typeof data.password === 'string' ? data.password : '',
    purok: text(data.purok),
    address: text(data.address),
    birthdate: text(data.birthdate),
    contactNumber: text(data.contactNumber).replace(/[\s-]/g, ''),
  };
  const errors = {};

  if (values.fullName.length < 3) errors.fullName = 'Enter your full name (at least 3 characters).';
  if (values.fullName.length > 120) errors.fullName = 'Full name is too long.';
  if (!EMAIL_RE.test(values.email)) errors.email = 'Enter a valid email address.';
  if (values.password.length < 8 || !/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = 'Use at least 8 characters with a letter and a number.';
  }
  if (data.confirmPassword !== undefined && data.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  if (!values.purok) errors.purok = 'Enter your purok.';
  if (values.address.length < 5) errors.address = 'Enter your street or house address.';

  const born = parseISODate(values.birthdate);
  if (!born) errors.birthdate = 'Enter a valid birthdate.';
  else if (born > today) errors.birthdate = 'Birthdate cannot be in the future.';
  else if (calculateAge(values.birthdate, today) < 18) errors.birthdate = 'You must be at least 18 to register.';

  if (!PH_MOBILE_RE.test(values.contactNumber)) errors.contactNumber = 'Use an 11-digit mobile number starting with 09.';

  return { valid: Object.keys(errors).length === 0, errors, values };
}

export function validateRequestForm(data = {}) {
  const values = { requestTypeId: Number(data.requestTypeId), purpose: text(data.purpose) };
  const errors = {};
  if (!Number.isInteger(values.requestTypeId) || values.requestTypeId < 1) errors.requestTypeId = 'Choose a document.';
  if (values.purpose.length < 10) errors.purpose = 'Describe the purpose in at least 10 characters.';
  else if (values.purpose.length > 255) errors.purpose = 'Keep the purpose under 255 characters.';
  return { valid: Object.keys(errors).length === 0, errors, values };
}

export function validateStatusUpdate(data = {}) {
  const values = { status: text(data.status), rejectionReason: text(data.rejectionReason) };
  const errors = {};
  if (!STATUSES.includes(values.status) || ['Pending', 'Cancelled'].includes(values.status)) {
    errors.status = 'Choose a valid status.';
  }
  if (values.status === 'Rejected' && values.rejectionReason.length < 5) {
    errors.rejectionReason = 'Give a reason so the resident knows what to fix (at least 5 characters).';
  }
  if (values.rejectionReason.length > 255) errors.rejectionReason = 'Keep the reason under 255 characters.';
  return { valid: Object.keys(errors).length === 0, errors, values };
}
