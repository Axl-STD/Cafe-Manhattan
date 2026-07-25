const { filterXSS } = require('xss');

// Sanitiza recursivamente todos los strings del body contra XSS.
function sanitizeValue(value) {
  if (typeof value === 'string') return filterXSS(value.trim());
  if (Array.isArray(value)) return value.map(sanitizeValue);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = sanitizeValue(value[key]);
    return out;
  }
  return value;
}

function sanitizeBody(req, res, next) {
  if (req.body) req.body = sanitizeValue(req.body);
  next();
}

module.exports = sanitizeBody;
