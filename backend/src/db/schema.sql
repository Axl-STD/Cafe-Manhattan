-- Esquema de base de datos: restaurante_cafe
-- NOTA: Ejecutar en orden. Corrige bugs del schema anterior:
--   - canje_recompensas referenciaba "rewards" (no existía) → ahora referencia "recompensas"
--   - bitacora.acción (con tilde) → bitacora.accion (sin tilde, consistente con controllers)
--   - productos ya incluye stock (ya estaba en el schema anterior, se mantiene)

CREATE TABLE IF NOT EXISTS usuarios (
  id           SERIAL PRIMARY KEY,
  nombre       VARCHAR(150) NOT NULL,
  email        VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  telefono     VARCHAR(30),
  rol          VARCHAR(20) NOT NULL DEFAULT 'cliente' CHECK (rol IN ('cliente','admin')),
  puntos       INTEGER NOT NULL DEFAULT 0,
  activo       BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS direcciones (
  id          SERIAL PRIMARY KEY,
  usuario_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  direccion   VARCHAR(255) NOT NULL,
  es_principal BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS categorias (
  id     SERIAL PRIMARY KEY,
  nombre VARCHAR(100) UNIQUE NOT NULL,
  activo BOOLEAN NOT NULL DEFAULT true
);

-- stock: inventario físico. disponible: toggle manual del admin.
-- Un producto se puede vender si disponible=true Y stock>0.
CREATE TABLE IF NOT EXISTS productos (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio      NUMERIC(10,2) NOT NULL CHECK (precio >= 0),
  imagen_url  VARCHAR(500),
  categoria_id INTEGER REFERENCES categorias(id),
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  disponible  BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pedidos (
  id               SERIAL PRIMARY KEY,
  usuario_id       INTEGER NOT NULL REFERENCES usuarios(id),
  direccion_id     INTEGER REFERENCES direcciones(id),
  subtotal         NUMERIC(10,2) NOT NULL,
  descuento        NUMERIC(10,2) NOT NULL DEFAULT 0,
  total            NUMERIC(10,2) NOT NULL,
  metodo_pago      VARCHAR(20) NOT NULL DEFAULT 'efectivo',
  estado           VARCHAR(30) NOT NULL DEFAULT 'Pendiente'
    CHECK (estado IN ('Pendiente','En preparación','En camino','Entregado','Cancelado')),
  puntos_canjeados INTEGER NOT NULL DEFAULT 0,
  puntos_ganados   INTEGER NOT NULL DEFAULT 0,
  created_at       TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pedido_detalle (
  id             SERIAL PRIMARY KEY,
  pedido_id      INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id    INTEGER NOT NULL REFERENCES productos(id),
  cantidad       INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(10,2) NOT NULL,
  -- true cuando este ítem proviene de un canje de recompensa (precio Q0.01, no genera puntos)
  es_canje       BOOLEAN NOT NULL DEFAULT false
);

-- ─── RECOMPENSAS ──────────────────────────────────────────────────────────────
-- Una recompensa vincula un producto existente a un costo en puntos.
-- NUNCA duplica el producto ni modifica su precio.
-- limite_diario         : máx. canjes totales de esta recompensa por día (NULL = sin límite)
-- limite_diario_cliente : máx. canjes por cliente por día              (NULL = sin límite)
-- limite_mensual_cliente: máx. canjes por cliente por mes              (NULL = sin límite)
CREATE TABLE IF NOT EXISTS recompensas (
  id                     SERIAL PRIMARY KEY,
  producto_id            INTEGER NOT NULL REFERENCES productos(id),
  puntos_requeridos      INTEGER NOT NULL CHECK (puntos_requeridos > 0),
  es_activo              BOOLEAN NOT NULL DEFAULT true,
  limite_diario          INTEGER CHECK (limite_diario > 0),
  limite_diario_cliente  INTEGER CHECK (limite_diario_cliente > 0),
  limite_mensual_cliente INTEGER CHECK (limite_mensual_cliente > 0),
  created_at             TIMESTAMP NOT NULL DEFAULT now(),
  updated_at             TIMESTAMP NOT NULL DEFAULT now()
);

-- Registro inmutable de cada canje. Snapshot del precio y puntos al momento del canje.
-- clave_idempotencia: evita doble descuento por doble clic / reintento de red.
CREATE TABLE IF NOT EXISTS canje_recompensas (
  id                      SERIAL PRIMARY KEY,
  recompensa_id           INTEGER NOT NULL REFERENCES recompensas(id),   -- BUG CORREGIDO: era "rewards"
  producto_id             INTEGER NOT NULL REFERENCES productos(id),
  cliente_id              INTEGER NOT NULL REFERENCES usuarios(id),
  pedido_id               INTEGER REFERENCES pedidos(id),
  puntos_gastados         INTEGER NOT NULL,
  precio_original_producto NUMERIC(10,2) NOT NULL,                       -- snapshot histórico
  precio_de_canje         NUMERIC(10,2) NOT NULL DEFAULT 0.01,           -- siempre Q0.01
  clave_idempotencia      VARCHAR(100) UNIQUE NOT NULL,
  created_at              TIMESTAMP NOT NULL DEFAULT now()
);

-- Ledger de puntos: fuente de verdad histórica.
-- usuarios.puntos es el saldo cacheado; siempre se actualiza junto con un movimiento aquí.
-- puntos: positivo (EARN/ADJUSTMENT) o negativo (REDEEM/EXPIRE)
CREATE TABLE IF NOT EXISTS transaccion_puntos (
  id             SERIAL PRIMARY KEY,
  cliente_id     INTEGER NOT NULL REFERENCES usuarios(id),
  tipo           VARCHAR(20) NOT NULL CHECK (tipo IN ('EARN','REDEEM','ADJUSTMENT','EXPIRE')),
  puntos         INTEGER NOT NULL,
  referencia_tipo VARCHAR(50),   -- 'ORDER' | 'REWARD_REDEMPTION' | 'ADJUSTMENT'
  referencia_id  INTEGER,
  created_at     TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS promociones (
  id                   SERIAL PRIMARY KEY,
  nombre               VARCHAR(150) NOT NULL,
  descripcion          TEXT,
  descuento_porcentaje NUMERIC(5,2) NOT NULL CHECK (descuento_porcentaje BETWEEN 0 AND 100),
  fecha_inicio         DATE NOT NULL,
  fecha_fin            DATE NOT NULL,
  activo               BOOLEAN NOT NULL DEFAULT true
);

-- BUG CORREGIDO: "acción" (con tilde) → "accion" (sin tilde)
CREATE TABLE IF NOT EXISTS bitacora (
  id        SERIAL PRIMARY KEY,
  admin_id  INTEGER REFERENCES usuarios(id),
  accion    VARCHAR(150) NOT NULL,
  detalle   TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT now()
);
