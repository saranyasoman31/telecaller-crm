const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "telecaller_db",
  password: "postgres",
  port: 5432,
});

pool.connect((err) => {
  if (err) {
    console.error("❌ PostgreSQL connection error", err);
  } else {
    console.log("✅ PostgreSQL connected");
  }
});

module.exports = pool;