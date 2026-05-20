const { registerUser, loginUser } = require('../services/authService');

async function register(req, res, next) {
  try {
    const result = await registerUser(req.body);
    return res.status(result.status).json(result.success
      ? { user: result.user, token: result.token }
      : { errors: result.errors });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    return res.status(result.status).json(result.success
      ? { user: result.user, token: result.token }
      : { errors: result.errors });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login
};
