function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function validateReservationInput(input) {
  const errors = [];

  if (!isNonEmptyString(input.fieldName)) errors.push('Field name is required.');
  if (!isNonEmptyString(input.sportType)) errors.push('Sport type is required.');
  if (!isDate(input.reservationDate)) errors.push('Reservation date must use YYYY-MM-DD format.');
  if (!isTime(input.startTime)) errors.push('Start time must use HH:mm format.');
  if (!isTime(input.endTime)) errors.push('End time must use HH:mm format.');
  if (isTime(input.startTime) && isTime(input.endTime) && input.startTime >= input.endTime) {
    errors.push('End time must be later than start time.');
  }

  const playerCount = Number(input.playerCount);
  if (!Number.isInteger(playerCount) || playerCount < 1 || playerCount > 40) {
    errors.push('Player count must be between 1 and 40.');
  }

  const allowedStatuses = ['confirmed', 'cancelled', 'completed'];
  if (input.status && !allowedStatuses.includes(input.status)) {
    errors.push('Status must be confirmed, cancelled, or completed.');
  }

  return errors;
}

function validateRegisterInput(input) {
  const errors = [];

  if (!isNonEmptyString(input.name)) errors.push('Name is required.');
  if (!isEmail(input.email || '')) errors.push('Valid email is required.');
  if (!isNonEmptyString(input.password) || input.password.length < 6) {
    errors.push('Password must be at least 6 characters.');
  }

  return errors;
}

module.exports = {
  validateReservationInput,
  validateRegisterInput
};
