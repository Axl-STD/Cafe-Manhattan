const db = require('../config/db');

const RADIO_TIERRA_KM = 6371;

// Distancia en línea recta entre dos coordenadas (fórmula de Haversine).
function distanciaKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return RADIO_TIERRA_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// POST /api/validate-location — Tarea 2D.2
// Body: { lat, lng }. Público (no requiere auth: se valida antes de tener
// que iniciar sesión en el flujo de checkout, según Tarea 2D.4).
async function validarUbicacion(req, res, next) {
  try {
    const lat = Number(req.body.lat);
    const lng = Number(req.body.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return res.status(400).json({ error: 'lat y lng son requeridos y deben ser numéricos' });
    }

    const { rows: zonas } = await db.query(
      'SELECT nombre, lat_centro, lng_centro, radio_km FROM zonas_entrega WHERE activo = true'
    );

    let mejor = null;
    for (const z of zonas) {
      const d = distanciaKm(lat, lng, Number(z.lat_centro), Number(z.lng_centro));
      if (!mejor || d < mejor.distancia_km) mejor = { zona: z.nombre, distancia_km: d, radio_km: Number(z.radio_km) };
    }

    if (!mejor) {
      return res.json({ valido: false, mensaje: 'No hay zonas de entrega configuradas' });
    }

    const valido = mejor.distancia_km <= mejor.radio_km;
    res.json({
      valido,
      zona: mejor.zona,
      distancia_km: Number(mejor.distancia_km.toFixed(2)),
      mensaje: valido ? 'Ubicación dentro de la zona de entrega' : 'Fuera de la zona de entrega disponible',
    });
  } catch (err) { next(err); }
}

// ── Admin: gestión de zonas ──────────────────────────────────────────────────
async function listarZonas(req, res, next) {
  try {
    const { rows } = await db.query('SELECT * FROM zonas_entrega ORDER BY id');
    res.json(rows);
  } catch (err) { next(err); }
}

async function crearZona(req, res, next) {
  try {
    const { nombre, lat_centro, lng_centro, radio_km } = req.body;
    const { rows } = await db.query(
      `INSERT INTO zonas_entrega (nombre, lat_centro, lng_centro, radio_km)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [nombre, lat_centro, lng_centro, radio_km]
    );
    res.status(201).json(rows[0]);
  } catch (err) { next(err); }
}

async function actualizarZona(req, res, next) {
  try {
    const { nombre, lat_centro, lng_centro, radio_km, activo } = req.body;
    const { rows } = await db.query(
      `UPDATE zonas_entrega SET
        nombre = COALESCE($1, nombre), lat_centro = COALESCE($2, lat_centro),
        lng_centro = COALESCE($3, lng_centro), radio_km = COALESCE($4, radio_km),
        activo = COALESCE($5, activo)
       WHERE id = $6 RETURNING *`,
      [nombre, lat_centro, lng_centro, radio_km, activo, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Zona no encontrada' });
    res.json(rows[0]);
  } catch (err) { next(err); }
}

module.exports = { validarUbicacion, distanciaKm, listarZonas, crearZona, actualizarZona };