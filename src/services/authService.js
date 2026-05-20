const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const { run, get } = require('../db/database');
const { validateRegisterInput } = require('../utils/validators');

function createToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    jwtSecret,
    { expiresIn: '2h' }
  );
}

async function registerUser(input) {
  const errors = validateRegisterInput(input);
  if (errors.length > 0) {
    return { success: false, status: 400, errors };
  }

  const existingUser = await get('SELECT id FROM users WHERE email = ?', [input.email.toLowerCase()]);
  if (existingUser) {
    return { success: false, status: 409, errors: ['Email is already registered.'] };
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const result = await run(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [input.name.trim(), input.email.toLowerCase().trim(), passwordHash]
  );

  const user = { id: result.id, name: input.name.trim(), email: input.email.toLowerCase().trim() };
  return { success: true, status: 201, user, token: createToken(user) };
}

async function loginUser(input) {
  const user = await get('SELECT * FROM users WHERE email = ?', [(input.email || '').toLowerCase().trim()]);
  if (!user) {
    return { success: false, status: 401, errors: ['Invalid email or password.'] };
  }

  const passwordMatches = await bcrypt.compare(input.password || '', user.password_hash);
  if (!passwordMatches) {
    return { success: false, status: 401, errors: ['Invalid email or password.'] };
  }

  const safeUser = { id: user.id, name: user.name, email: user.email };
  return { success: true, status: 200, user: safeUser, token: createToken(safeUser) };
}

module.exports = {
  registerUser,
  loginUser,
  createToken
};
