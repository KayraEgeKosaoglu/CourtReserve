const express = require('express');
const {
  listReservations,
  createReservation,
  updateReservation,
  deleteReservation
} = require('../services/reservationService');
const { requireAuth } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const reservations = await listReservations(req.user.id, req.query.search || '');
    return res.json({ reservations });
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const result = await createReservation(req.user.id, req.body);
    return res.status(result.status).json(result.success
      ? { reservation: result.reservation }
      : { errors: result.errors });
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const result = await updateReservation(req.user.id, Number(req.params.id), req.body);
    return res.status(result.status).json(result.success
      ? { reservation: result.reservation }
      : { errors: result.errors });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const result = await deleteReservation(req.user.id, Number(req.params.id));
    if (result.success) {
      return res.status(204).send();
    }
    return res.status(result.status).json({ errors: result.errors });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
