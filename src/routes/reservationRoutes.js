const express = require('express');
const {
  getReservations,
  addReservation,
  editReservation,
  removeReservation
} = require('../controllers/reservationController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/', getReservations);
router.post('/', addReservation);
router.put('/:id', editReservation);
router.delete('/:id', removeReservation);

module.exports = router;
