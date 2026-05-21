const { Pool } = require("pg");

// Database connection
// In production, use environment variables
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "crisis_network",
  password: process.env.DB_PASSWORD || "Anavayamma1234",
  port: process.env.DB_PORT || 5432,
});

module.exports = pool;
