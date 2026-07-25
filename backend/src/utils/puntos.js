// 10 puntos por cada quetzal gastado, proporcional a centavos.
function calcularPuntosGanados(total) {
  return Math.round(Number(total) * 10);
}
// 1 punto = Q0.10 de descuento
function valorDescuentoPorPuntos(puntos) {
  return Number((Number(puntos) * 0.1).toFixed(2));
}
module.exports = { calcularPuntosGanados, valorDescuentoPorPuntos };
