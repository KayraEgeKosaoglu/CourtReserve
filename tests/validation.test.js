const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateReservationInput,
  validateRegisterInput
} = require('../src/services/validation');

test('accepts a valid reservation', () => {
  const errors = validateReservationInput({
    fieldName: 'Central Court',
    sportType: 'Football',
    reservationDate: '2026-05-22',
    startTime: '18:00',
    endTime: '19:00',
    playerCount: 10,
    status: 'confirmed'
  });

  assert.deepEqual(errors, []);
});

test('rejects invalid reservation time and player count', () => {
  const errors = validateReservationInput({
    fieldName: '',
    sportType: 'Football',
    reservationDate: '2026-05-22',
    startTime: '20:00',
    endTime: '19:00',
    playerCount: 0,
    status: 'waiting'
  });

  assert.ok(errors.includes('Field name is required.'));
  assert.ok(errors.includes('End time must be later than start time.'));
  assert.ok(errors.includes('Player count must be between 1 and 40.'));
  assert.ok(errors.includes('Status must be confirmed, cancelled, or completed.'));
});

test('validates register input', () => {
  const errors = validateRegisterInput({
    name: 'Kayra',
    email: 'kayra@example.com',
    password: 'secret1'
  });

  assert.deepEqual(errors, []);
});
