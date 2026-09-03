// Ejecuta el esquema SQL y crea datos base (categorías + admin por defecto)
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const env = require('../config/env');

async function run() {
  const client = await pool.connect();
  try {
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await client.query(schema);
    console.log('✔ Tablas creadas/verificadas');

    const categorias = ['Bebidas Frías', 'Bebidas Calientes', 'Postres', 'Panes'];
    for (const nombre of categorias) {
      await client.query(
        'INSERT INTO categorias (nombre) VALUES ($1) ON CONFLICT (nombre) DO NOTHING',
        [nombre]
      );
    }
    console.log('✔ Categorías base insertadas');

    const { rows } = await client.query('SELECT id FROM usuarios WHERE email = $1', [env.adminEmail]);
    if (rows.length === 0) {
      const hash = await bcrypt.hash(env.adminPassword, 10);
      await client.query(
        `INSERT INTO usuarios (nombre, email, password_hash, rol, activo)
         VALUES ($1,$2,$3,'admin',true)`,
        ['Administrador', env.adminEmail, hash]
      );
      console.log('✔ Administrador por defecto creado:', env.adminEmail);
    } else {
      console.log('✔ Administrador por defecto ya existe');
    }
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((err) => {
  console.error('Error al inicializar la base de datos:', err);
  process.exit(1);
});
