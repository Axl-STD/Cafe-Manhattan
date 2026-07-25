const router = require('express').Router();
router.get('/', require('../controllers/promocionController').listarVigentes);
module.exports = router;
