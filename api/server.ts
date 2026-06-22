/**
 * local server entry file, for local development
 */
import app from './app.js';
import { initDatabase } from './db/init.js';
import { seedDatabase } from './db/seed.js';
import db from './db/connection.js';

const isDatabaseEmpty = (): boolean => {
  const row = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='stores'").get() as { name: string } | undefined;
  if (!row) return true;
  const countRow = db.prepare('SELECT COUNT(*) as count FROM stores').get() as { count: number };
  return countRow.count === 0;
};

const initializeDatabase = (): void => {
  initDatabase();
  if (isDatabaseEmpty()) {
    console.log('Database is empty, running seed...');
    seedDatabase();
    console.log('Database seeded successfully');
  } else {
    console.log('Database already has data, skipping seed');
  }
};

initializeDatabase();

/**
 * start server with port
 */
const PORT = parseInt(process.env.PORT || '4000', 10);

const server = app.listen(PORT, '127.0.0.1', () => {
  console.log(`Server ready on http://127.0.0.1:${PORT}`);
});

/**
 * close server
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;
