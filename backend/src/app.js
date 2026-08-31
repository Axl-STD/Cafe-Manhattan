const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const sanitizeBody = require('./middleware/sanitize');
const { generalLimiter } = require('./middleware/rateLimiter');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const routes = require('./routes');

const app = express();

app.use(helmet()); // Cabeceras HTTP seguras
app.use(cors({ origin: env.frontendOrigin, credentials: true })); // CORS restringido al frontend
app.use(express.json({ limit: '1mb' }));
app.use(sanitizeBody); // Sanitización anti-XSS de todo el body
app.use(generalLimiter); // Rate limiting general

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/validate-location', require('./routes/ubicacionRoutes')); // Tarea 2D.2
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;