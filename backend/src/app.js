const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { FRONTEND_DIR } = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const { fail } = require('./utils/response');

const app = express();
app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: { directives: { ...helmet.contentSecurityPolicy.getDefaultDirectives(), 'upgrade-insecure-requests': null } } }));
app.use(cors({ origin: true }));
app.use(express.json({ limit: '100kb' }));

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000, limit: Number(process.env.API_RATE_LIMIT || 1000), standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please slow down', data: null },
}));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/notes', require('./routes/noteRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api', (req, res) => fail(res, 404, 'API route not found'));

// Frontend (plain HTML/CSS/JS). The uploads folder is NOT served statically.
app.use(express.static(FRONTEND_DIR + '/pages'));
app.use('/css', express.static(FRONTEND_DIR + '/css'));
app.use('/js', express.static(FRONTEND_DIR + '/js'));

app.use(errorHandler);
module.exports = app;
