const express = require('express');
const { registerUser, loginUser } = require('../services/authService');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const result = await registerUser(req.body);
    return res.status(result.status).json(result.success
      ? { user: result.user, token: result.token }
      : { errors: result.errors });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const result = await loginUser(req.body);
    return res.status(result.status).json(result.success
      ? { user: result.user, token: result.token }
      : { errors: result.errors });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
