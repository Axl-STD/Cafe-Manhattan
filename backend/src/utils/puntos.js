// Regla de negocio: Q1 = 1 punto (proporcional a centavos).
// Items con es_canje=true NO generan puntos.
function calcularPuntosGanados(total) {
  return Math.round(Number(total) * 1); // 1 pto / Q1
}

// 1 punto = Q0.10 de descuento en pedido normal (canje parcial de puntos).
// Diferente al canje de recompensa, que usa precio Q0.01 directamente.
function valorDescuentoPorPuntos(puntos) {
  return Number((Number(puntos) * 0.1).toFixed(2));
}

module.exports = { calcularPuntosGanados, valorDescuentoPorPuntos };