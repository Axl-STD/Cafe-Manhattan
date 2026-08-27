-- ─── CAMBIOS AL SCHEMA EXISTENTE ─────────────────────────────────────────────
-- Ejecutar este archivo DESPUÉS del schema.sql base.
-- Usa ALTER TABLE para no perder datos existentes.

-- 1. Ampliar roles: cliente | pedidos | supervisor | administrador
--    (Si la constraint ya existe, eliminarla primero)
ALTER TABLE usuarios DROP CONSTRAINT IF EXISTS usuarios_rol_check;
ALTER TABLE usuarios ADD CONSTRAINT usuarios_rol_check
  CHECK (rol IN ('cliente', 'pedidos', 'supervisor', 'administrador'));

-- Migrar rol='admin' histórico → 'administrador'
UPDATE usuarios SET rol = 'administrador' WHERE rol = 'admin';

-- 2. Tabla de reservas de inventario (carrito)
CREATE TABLE IF NOT EXISTS reservas_inventario (
  id          SERIAL PRIMARY KEY,
  usuario_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  cantidad    INTEGER NOT NULL CHECK (cantidad > 0),
  expira_en   TIMESTAMP NOT NULL DEFAULT (now() + INTERVAL '30 minutes'),
  created_at  TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_reservas_expira ON reservas_inventario (expira_en);
CREATE INDEX IF NOT EXISTS idx_reservas_usuario ON reservas_inventario (usuario_id);

-- 3. Tabla de uso de promociones por usuario (un cupón = un uso por usuario)
CREATE TABLE IF NOT EXISTS uso_promociones (
  id           SERIAL PRIMARY KEY,
  promocion_id INTEGER NOT NULL REFERENCES promociones(id),
  usuario_id   INTEGER NOT NULL REFERENCES usuarios(id),
  pedido_id    INTEGER REFERENCES pedidos(id),
  created_at   TIMESTAMP NOT NULL DEFAULT now(),
  UNIQUE (promocion_id, usuario_id)   -- un uso por usuario por promoción
);
