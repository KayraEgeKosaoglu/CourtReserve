const { run, get, all } = require('../db/database');
const { validateReservationInput } = require('../utils/validators');

function mapReservation(row) {
  return {
    id: row.id,
    fieldName: row.field_name,
    sportType: row.sport_type,
    reservationDate: row.reservation_date,
    startTime: row.start_time,
    endTime: row.end_time,
    playerCount: row.player_count,
    status: row.status,
    notes: row.notes || '',
    createdAt: row.created_at
  };
}

async function listReservations(userId, search = '') {
  const trimmedSearch = `%${search.trim()}%`;

  const rows = search.trim()
    ? await all(
        `SELECT * FROM reservations
         WHERE user_id = ?
         AND (field_name LIKE ? OR sport_type LIKE ? OR reservation_date LIKE ? OR status LIKE ?)
         ORDER BY reservation_date, start_time`,
        [userId, trimmedSearch, trimmedSearch, trimmedSearch, trimmedSearch]
      )
    : await all(
        'SELECT * FROM reservations WHERE user_id = ? ORDER BY reservation_date, start_time',
        [userId]
      );

  return rows.map(mapReservation);
}

async function createReservation(userId, input) {
  const errors = validateReservationInput(input);
  if (errors.length > 0) {
    return { success: false, status: 400, errors };
  }

  const conflict = await get(
    `SELECT id FROM reservations
     WHERE field_name = ?
     AND reservation_date = ?
     AND status = 'confirmed'
     AND NOT (end_time <= ? OR start_time >= ?)`,
    [input.fieldName.trim(), input.reservationDate, input.startTime, input.endTime]
  );

  if (conflict) {
    return { success: false, status: 409, errors: ['This field is already reserved for that time.'] };
  }

  const result = await run(
    `INSERT INTO reservations
     (user_id, field_name, sport_type, reservation_date, start_time, end_time, player_count, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      input.fieldName.trim(),
      input.sportType.trim(),
      input.reservationDate,
      input.startTime,
      input.endTime,
      Number(input.playerCount),
      input.status || 'confirmed',
      input.notes || ''
    ]
  );

  const row = await get('SELECT * FROM reservations WHERE id = ? AND user_id = ?', [result.id, userId]);
  return { success: true, status: 201, reservation: mapReservation(row) };
}

async function updateReservation(userId, id, input) {
  const errors = validateReservationInput(input);
  if (errors.length > 0) {
    return { success: false, status: 400, errors };
  }

  const existing = await get('SELECT id FROM reservations WHERE id = ? AND user_id = ?', [id, userId]);
  if (!existing) {
    return { success: false, status: 404, errors: ['Reservation not found.'] };
  }

  const conflict = await get(
    `SELECT id FROM reservations
     WHERE id != ?
     AND field_name = ?
     AND reservation_date = ?
     AND status = 'confirmed'
     AND NOT (end_time <= ? OR start_time >= ?)`,
    [id, input.fieldName.trim(), input.reservationDate, input.startTime, input.endTime]
  );

  if (conflict) {
    return { success: false, status: 409, errors: ['This field is already reserved for that time.'] };
  }

  await run(
    `UPDATE reservations
     SET field_name = ?, sport_type = ?, reservation_date = ?, start_time = ?,
         end_time = ?, player_count = ?, status = ?, notes = ?
     WHERE id = ? AND user_id = ?`,
    [
      input.fieldName.trim(),
      input.sportType.trim(),
      input.reservationDate,
      input.startTime,
      input.endTime,
      Number(input.playerCount),
      input.status || 'confirmed',
      input.notes || '',
      id,
      userId
    ]
  );

  const row = await get('SELECT * FROM reservations WHERE id = ? AND user_id = ?', [id, userId]);
  return { success: true, status: 200, reservation: mapReservation(row) };
}

async function deleteReservation(userId, id) {
  const result = await run('DELETE FROM reservations WHERE id = ? AND user_id = ?', [id, userId]);
  if (result.changes === 0) {
    return { success: false, status: 404, errors: ['Reservation not found.'] };
  }

  return { success: true, status: 204 };
}

module.exports = {
  listReservations,
  createReservation,
  updateReservation,
  deleteReservation
};
