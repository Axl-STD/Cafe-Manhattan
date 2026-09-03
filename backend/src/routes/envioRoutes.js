const router = require('express').Router();
router.get('/calcular', require('../controllers/envioController').calcular);
module.exports = router;