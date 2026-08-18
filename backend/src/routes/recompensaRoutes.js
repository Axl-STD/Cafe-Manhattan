const router          = require('express').Router();
const { body, param } = require('express-validator');
const checkValidation = require('../utils/validate');
const { requireAuth } = require('../middleware/auth');
const recompensaCtrl  = require('../controllers/recompensaController');
const canjeCtrl       = require('../controllers/canjeController');

// ── Público ───────────────────────────────────────────────────────────────────
router.get('/', recompensaCtrl.listarPublico);

// ── Cliente autenticado ───────────────────────────────────────────────────────
router.get('/mis-canjes', requireAuth, canjeCtrl.misCanjes);

router.post(
  '/:id/canjear',
  requireAuth,
  [param('id').isInt({ min: 1 }).withMessage('ID de recompensa inválido')],
  checkValidation,
  canjeCtrl.canjear
);

module.exports = router;
