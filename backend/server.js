/**
 * Root Server Entry Point
 * Bridges root server execution to src/server.js for backward compatibility with Vercel and existing tooling.
 */
import app from './src/server.js';

export default app;
