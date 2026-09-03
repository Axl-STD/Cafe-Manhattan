export const formatFechaGT = (fechaInput?: string | Date | null): string => {
  if (!fechaInput) return '';
  let date: Date;

  if (fechaInput instanceof Date) {
    date = fechaInput;
  } else if (typeof fechaInput === 'string') {
    let normalized = fechaInput.trim();
    // Si viene de PostgreSQL sin 'Z' ni '+/-06:00', es un timestamp UTC de la base de datos
    if (!normalized.endsWith('Z') && !/[+-]\d{2}:?\d{2}$/.test(normalized)) {
      normalized = normalized.replace(' ', 'T') + 'Z';
    }
    date = new Date(normalized);
  } else {
    date = new Date(fechaInput);
  }

  if (isNaN(date.getTime())) return String(fechaInput);

  return date.toLocaleString('es-GT', {
    timeZone: 'America/Guatemala',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
};
