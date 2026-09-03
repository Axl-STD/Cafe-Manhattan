const router = require('express').Router();
// POST /api/validate-location — Tarea 2D.2 (público, sin auth)
router.post('/', require('../controllers/ubicacionController').validarUbicacion);
module.exports = router;