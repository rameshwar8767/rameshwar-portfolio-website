import app from './app.js';
import { config, validateEnv } from './config/env.js';
import { connectDB, closeDB } from './config/db.js';

validateEnv();

let server;

const startServer = async () => {
  try {
    await connectDB();

    // In serverless environments (like Vercel), app.listen is handled automatically
    if (!process.env.VERCEL) {
      server = app.listen(config.port, () => {
        console.log(`🚀 Portfolio backend server running in [${config.env}] mode on port ${config.port}`);
      });
    }
  } catch (error) {
    console.error('Fatal error starting server:', error);
    if (!process.env.VERCEL) {
      process.exit(1);
    }
  }
};

startServer();

// ==========================================
// GRACEFUL SHUTDOWN (SIGTERM / SIGINT)
// ==========================================
const shutdown = async (signal) => {
  console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);

  if (server) {
    server.close(async () => {
      console.log('HTTP server closed.');
      await closeDB();
      console.log('Graceful shutdown complete. Exiting.');
      process.exit(0);
    });

    // Force shutdown if taking too long
    setTimeout(() => {
      console.error('Shutdown timed out. Forcing process exit.');
      process.exit(1);
    }, 10000);
  } else {
    await closeDB();
    process.exit(0);
  }
};

if (!process.env.VERCEL) {
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (err) => {
    console.error('Unhandled Promise Rejection:', err);
  });

  process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    shutdown('UNCAUGHT_EXCEPTION');
  });
}

export default app;
