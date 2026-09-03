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

-- 4. Tarea 1.1: costos de envío configurables por rango de subtotal.
--    subtotal_hasta NULL = rango abierto (sin límite superior).
CREATE TABLE IF NOT EXISTS envio_tarifas (
  id              SERIAL PRIMARY KEY,
  subtotal_desde  NUMERIC(10,2) NOT NULL CHECK (subtotal_desde >= 0),
  subtotal_hasta  NUMERIC(10,2), -- NULL = sin tope
  costo           NUMERIC(10,2) NOT NULL CHECK (costo >= 0),
  activo          BOOLEAN NOT NULL DEFAULT true,
  created_at      TIMESTAMP NOT NULL DEFAULT now()
);

-- Rangos base (ajustables desde /admin/envio-tarifas): envío gratis desde Q150.
INSERT INTO envio_tarifas (subtotal_desde, subtotal_hasta, costo)
SELECT * FROM (VALUES
  (0.00,   50.00,  20.00),
  (50.01,  150.00, 10.00),
  (150.01, NULL,   0.00)
) AS v(subtotal_desde, subtotal_hasta, costo)
WHERE NOT EXISTS (SELECT 1 FROM envio_tarifas);

-- 5. Tarea 2D.1: zona(s) válida(s) de entrega. Círculo definido por centro
--    (lat/lng) y radio en km. Puede haber varias zonas activas (ej. varias
--    sucursales); un punto es válido si cae dentro de AL MENOS una.
CREATE TABLE IF NOT EXISTS zonas_entrega (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  lat_centro  NUMERIC(10,7) NOT NULL,
  lng_centro  NUMERIC(10,7) NOT NULL,
  radio_km    NUMERIC(6,2) NOT NULL CHECK (radio_km > 0),
  activo      BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMP NOT NULL DEFAULT now()
);

-- 6. Tarea 2D.3: permitir guardar coordenadas exactas como dirección de envío
--    de un pedido, además de (u opcional a) direccion_id.
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS direccion_lat NUMERIC(10,7);
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS direccion_lng NUMERIC(10,7);