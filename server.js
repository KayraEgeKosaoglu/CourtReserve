const app = require('./src/app');
const { port } = require('./src/config/env');
const { initDb } = require('./src/db/database');

async function startServer() {
  await initDb();
  app.listen(port, () => {
    console.log(`CourtReserve is running at http://localhost:${port}`);
    console.log(`Swagger docs are available at http://localhost:${port}/api-docs`);
  });
}

startServer();
