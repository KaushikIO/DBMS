// SmartPark configuration.
// Secrets come from the hosting environment. For local development they are
// read from the .env file next to this file (copy .env.example to .env).
// No database password is stored in the source code.
const fs = require('fs');
const path = require('path');

// Variables already set in the real environment take precedence over .env.
function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const text = line.trim();
    if (!text || text.startsWith('#')) continue;
    const eq = text.indexOf('=');
    if (eq < 1) continue;
    const key = text.slice(0, eq).trim();
    let value = text.slice(eq + 1).trim();
    if (/^(".*"|'.*')$/.test(value)) value = value.slice(1, -1);
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile(path.join(__dirname, '.env'));

// EthioDeploy injects its private MySQL connection as DATABASE_URL.
// Keep DB_HOST/DB_PORT/... for local development and other hosts.
function getDatabaseConfig() {
  if (process.env.DATABASE_URL) {
    let url;
    try {
      url = new URL(process.env.DATABASE_URL);
    } catch {
      throw new Error('DATABASE_URL is not a valid MySQL connection URL');
    }
    if (!['mysql:', 'mysql2:'].includes(url.protocol)) {
      throw new Error('DATABASE_URL must use mysql://');
    }
    const database = decodeURIComponent(url.pathname.replace(/^\//, ''));
    if (!url.hostname || !url.username || !database) {
      throw new Error('DATABASE_URL must include a host, username and database name');
    }
    return {
      host: url.hostname,
      port: Number(url.port) || 3306,
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database,
    };
  }
  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smartpark',
  };
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  host: process.env.HOST || '0.0.0.0',
  db: getDatabaseConfig(),
}
