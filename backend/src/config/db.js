const { Pool } = require('pg');
const env = require('./env');

// Pool con SSL para Supabase. Todas las consultas usan placeholders
// parametrizados ($1, $2...) para prevenir SQL Injection.
const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.dbSsl ? { rejectUnauthorized: false } : false,
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
