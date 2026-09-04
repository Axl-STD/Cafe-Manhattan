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

    // Coordenadas de Santa Lucía Cotzumalguapa, UVG Campus Sur y Escuintla Cabecera
    const SANTA_LUCIA_LAT = 14.3333;
    const SANTA_LUCIA_LNG = -91.0333;
    const UVG_CAMPUS_SUR_LAT = 14.3267;
    const UVG_CAMPUS_SUR_LNG = -91.0267;
    const ESCUINTLA_CABECERA_LAT = 14.3050;
    const ESCUINTLA_CABECERA_LNG = -90.7850;

    const distSantaLucia = distanciaKm(lat, lng, SANTA_LUCIA_LAT, SANTA_LUCIA_LNG);
    const distUvg = distanciaKm(lat, lng, UVG_CAMPUS_SUR_LAT, UVG_CAMPUS_SUR_LNG);
    const distEscuintla = distanciaKm(lat, lng, ESCUINTLA_CABECERA_LAT, ESCUINTLA_CABECERA_LNG);

    let esValido = false;
    let nombreZona = 'Santa Lucía Cotzumalguapa';
    let distanciaFinal = Math.min(distSantaLucia, distUvg, distEscuintla);

    if (zonas && zonas.length > 0) {
      for (const z of zonas) {
        const d = distanciaKm(lat, lng, Number(z.lat_centro), Number(z.lng_centro));
        if (d <= Number(z.radio_km)) {
          esValido = true;
          nombreZona = z.nombre;
          distanciaFinal = d;
          break;
        }
      }
    }

    // Cobertura interna para Escuintla (municipio y alrededores) y Santa Lucía Cotzumalguapa
    if (!esValido && (distSantaLucia <= 100 || distUvg <= 100 || distEscuintla <= 100)) {
      esValido = true;
      if (distEscuintla <= 50) {
        nombreZona = 'Escuintla';
      } else if (distUvg <= 25) {
        nombreZona = 'UVG Campus Sur';
      } else {
        nombreZona = 'Santa Lucía Cotzumalguapa';
      }
      distanciaFinal = Math.min(distSantaLucia, distUvg, distEscuintla);
    }

    res.json({
      valido: esValido,
      zona: nombreZona,
      distancia_km: Number(distanciaFinal.toFixed(2)),
      mensaje: esValido ? 'Ubicación dentro de la zona de entrega' : 'Ubicación fuera del área de cobertura disponible',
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