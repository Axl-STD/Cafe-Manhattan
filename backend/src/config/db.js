const { Pool, types } = require('pg');
const env = require('./env');

// Parsear TIMESTAMP (OID 1114) de PostgreSQL (Supabase) asumiendo UTC para forzar conversión limpia
types.setTypeParser(1114, (str) => {
  return str ? new Date(str.replace(' ', 'T') + 'Z') : null;
});

types.setTypeParser(1184, (str) => {
  return str ? new Date(str) : null;
});

// Pool con SSL para Supabase. Todas las consultas usan placeholders
// parametrizados ($1, $2...) para prevenir SQL Injection.
const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.dbSsl ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client:', err.message);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
