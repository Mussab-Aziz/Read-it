import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'readit_db',
  user: process.env.DB_USER || 'postgres',
  password: String(process.env.DB_PASSWORD || 'password'),
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('❌ Unexpected database error:', err);
  // Don't exit - just log. The pool will attempt to recover
  // New connections will be created as needed
  if (pool.waitingCount > 50) {
    console.warn(`⚠️ WARNING: Connection pool waiting queue is large (${pool.waitingCount}). Check for connection leaks!`);
  }
});

// Monitor connection pool stats (store ID so it can be cleared)
let poolMonitorInterval: NodeJS.Timeout | null = null;

const startPoolMonitoring = () => {
  if (poolMonitorInterval) return; // Already started
  poolMonitorInterval = setInterval(() => {
    if (pool.waitingCount > 0) {
      console.warn(`⚠️ Database Pool - Idle: ${pool.idleCount}, Waiting: ${pool.waitingCount}`);
    }
  }, 60000); // Log every 60 seconds
};

const stopPoolMonitoring = () => {
  if (poolMonitorInterval) {
    clearInterval(poolMonitorInterval);
    poolMonitorInterval = null;
  }
};

// Start monitoring
startPoolMonitoring();

// Cleanup on process exit
process.on('exit', stopPoolMonitoring);
process.on('SIGTERM', stopPoolMonitoring);
process.on('SIGINT', stopPoolMonitoring);

export default pool;
