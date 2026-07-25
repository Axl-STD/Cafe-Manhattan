// Simulación de procesamiento de pago con tarjeta (no se conecta a ninguna pasarela real).
function simular(req, res) {
  const { numero, cvv, vencimiento } = req.body.tarjeta || req.body;
  const limpio = String(numero || '').replace(/\s/g, '');
  const numeroValido = /^\d{16}$/.test(limpio);
  const cvvValido = /^\d{3,4}$/.test(String(cvv || ''));
  const vencValido = /^(0[1-9]|1[0-2])\/\d{2}$/.test(String(vencimiento || ''));

  if (!numeroValido || !cvvValido || !vencValido) {
    return res.status(400).json({ aprobado: false, error: 'Datos de tarjeta inválidos' });
  }
  res.json({ aprobado: true, referencia: `SIM-${Date.now()}` });
}

module.exports = { simular };
