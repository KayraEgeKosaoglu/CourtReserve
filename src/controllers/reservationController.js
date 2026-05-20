const {
  listReservations,
  createReservation,
  updateReservation,
  deleteReservation
} = require('../services/reservationService');

async function getReservations(req, res, next) {
  try {
    const reservations = await listReservations(req.user.id, req.query.search || '');
    return res.json({ reservations });
  } catch (error) {
    return next(error);
  }
}

async function addReservation(req, res, next) {
  try {
    const result = await createReservation(req.user.id, req.body);
    return res.status(result.status).json(result.success
      ? { reservation: result.reservation }
      : { errors: result.errors });
  } catch (error) {
    return next(error);
  }
}

async function editReservation(req, res, next) {
  try {
    const result = await updateReservation(req.user.id, Number(req.params.id), req.body);
    return res.status(result.status).json(result.success
      ? { reservation: result.reservation }
      : { errors: result.errors });
  } catch (error) {
    return next(error);
  }
}

async function removeReservation(req, res, next) {
  try {
    const result = await deleteReservation(req.user.id, Number(req.params.id));
    if (result.success) return res.status(204).send();
    return res.status(result.status).json({ errors: result.errors });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getReservations,
  addReservation,
  editReservation,
  removeReservation
};
