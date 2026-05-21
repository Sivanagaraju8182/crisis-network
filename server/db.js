const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.connect((err) => {
  if (err) {
    console.log("❌ Database Connection Error");
    console.log(err.message);
  } else {
    console.log("✅ Neon Database Connected Successfully");
  }
});

module.exports = pool;