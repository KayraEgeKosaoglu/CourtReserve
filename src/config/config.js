const path = require('path');

module.exports = {
  port: process.env.PORT || 3000,
  jwtSecret: process.env.JWT_SECRET || 'courtreserve-dev-secret',
  dbPath: process.env.DB_PATH || path.join(__dirname, '../../data/courtreserve.sqlite')
};
