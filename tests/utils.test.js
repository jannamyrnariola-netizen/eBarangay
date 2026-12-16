import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRegistration, validateLogin, validateRequestForm, validateStatusUpdate, calculateAge } from '../public/js/utils/validators.js';
import { computeFee, addBusinessDays, computeExpectedReleaseDate } from '../public/js/utils/fees.js';
import { formatPeso, formatDate, parseDbDate } from '../public/js/utils/formatters.js';
import { canTransition } from '../public/js/utils/status.js';

const today = new Date(2026, 11, 16); // 16 Dec 2026 (Wednesday)
const goodRegistration = {
  fullName: 'Ana Reyes', email: 'ANA@Example.com', password: 'Passw0rdX', confirmPassword: 'Passw0rdX',
  purok: 'Purok 1', address: '5 Burgos Street', birthdate: '2000-01-31', contactNumber: '0917 123 4567',
};

test('registration accepts good input and cleans it', () => {
  const { valid, values } = validateRegistration(goodRegistration, today);
  assert.equal(valid, true);
  assert.equal(values.email, 'ana@example.com');
  assert.equal(values.contactNumber, '09171234567');
});

test('registration rejects bad fields', () => {
  const { valid, errors } = validateRegistration(
    { ...goodRegistration, email: 'nope', password: 'short', confirmPassword: 'x', birthdate: '2020-01-01', contactNumber: '12345' }, today);
  assert.equal(valid, false);
  for (const key of ['email', 'password', 'confirmPassword', 'birthdate', 'contactNumber']) assert.ok(errors[key], key);
});

test('registration rejects impossible dates', () => {
  assert.ok(validateRegistration({ ...goodRegistration, birthdate: '2001-02-30' }, today).errors.birthdate);
});

test('login, request form and status update validation', () => {
  assert.equal(validateLogin({ email: 'a@b.co', password: 'x' }).valid, true);
  assert.equal(validateLogin({ email: '', password: '' }).valid, false);
  assert.equal(validateRequestForm({ requestTypeId: '2', purpose: 'Job application' }).valid, true);
  assert.equal(validateRequestForm({ requestTypeId: '', purpose: 'short' }).valid, false);
  assert.equal(validateStatusUpdate({ status: 'Rejected', rejectionReason: '' }).valid, false);
  assert.equal(validateStatusUpdate({ status: 'Approved' }).valid, true);
  assert.equal(validateStatusUpdate({ status: 'Cancelled' }).valid, false);
});

test('age calculation respects birthdays', () => {
  assert.equal(calculateAge('1966-12-16', today), 60);
  assert.equal(calculateAge('1966-12-17', today), 59);
});

test('fees: senior discount of 20% at 60+', () => {
  assert.equal(computeFee(50, 30), 50);
  assert.equal(computeFee(50, 60), 40);
  assert.equal(computeFee(0, 70), 0);
});

test('release dates skip weekends', () => {
  assert.equal(computeExpectedReleaseDate(today, 3), '2026-12-21'); // Wed + 3 working days = Mon
  assert.equal(addBusinessDays(new Date(2026, 11, 18), 1).getDay(), 1); // Fri + 1 = Mon
});

test('formatters', () => {
  assert.match(formatPeso(1234.5), /1,234\.50/);
  assert.match(formatDate('2026-12-16'), /December/);
  assert.ok(parseDbDate('2026-12-16 08:30:00') instanceof Date);
});

test('status transitions', () => {
  assert.equal(canTransition('Pending', 'Under Review'), true);
  assert.equal(canTransition('Pending', 'Released'), false);
  assert.equal(canTransition('Released', 'Pending'), false);
});

test('registration rejects a password with no number', () => {
  const { valid, errors } = validateRegistration(
    { ...goodRegistration, password: 'OnlyLetters', confirmPassword: 'OnlyLetters' }, today);
  assert.equal(valid, false);
  assert.ok(errors.password);
});

test('registration rejects residents under 18', () => {
  const { errors } = validateRegistration({ ...goodRegistration, birthdate: '2012-06-01' }, today);
  assert.ok(errors.birthdate);
});
