const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const { port } = require('./config/config');
const { initDb } = require('./db/database');
const authRoutes = require('./routes/authRoutes');
const reservationRoutes = require('./routes/reservationRoutes');

const app = express();
const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use('/api/auth', authRoutes);
app.use('/api/reservations', reservationRoutes);

app.use((req, res) => {
  res.status(404).json({ errors: ['Resource not found.'] });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ errors: ['Unexpected server error.'] });
});

async function start() {
  await initDb();
  app.listen(port, () => {
    console.log(`CourtReserve is running at http://localhost:${port}`);
    console.log(`Swagger docs are available at http://localhost:${port}/api-docs`);
  });
}

if (require.main === module) {
  start();
}

module.exports = app;
