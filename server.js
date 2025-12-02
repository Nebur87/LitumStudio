/**
 * SERVIDOR EXPRESS - LITUMSTUDIO PORTFOLIO
 * Backend profesional para LitumStudio
 * Web, Apps & Digital Solutions
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

// Importar rutas
const contactRoutes = require('./routes/contact');
const projectRoutes = require('./routes/projects');
const statsRoutes = require('./routes/stats');
const adminRoutes = require('./routes/admin');

// Importar middlewares
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const logger = require('./utils/logger');

// Importar pool MySQL
const { initPool } = require('./config/db');

// Inicializar Express
const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Inicializar conexión a MySQL
initPool().catch((err) => {
  console.error('Error inicializando la base de datos MySQL:', err);
  process.exit(1);
});

// ===== MIDDLEWARES DE SEGURIDAD =====
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:", "http:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por ventana
  message: {
    error: 'Demasiadas solicitudes, intenta de nuevo en 15 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 5, // máximo 5 formularios por hora por IP
  message: {
    error: 'Demasiados formularios enviados, intenta de nuevo en 1 hora'
  }
});

app.use(limiter);
app.use('/api/contact', contactLimiter);

// CORS configurado para producción
const corsOptions = {
  origin: NODE_ENV === 'production' 
    ? ['https://litumstudio.dev', 'https://www.litumstudio.dev']
    : ['http://localhost:3000', 'http://127.0.0.1:5500'],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(compression());

// Logging
if (NODE_ENV === 'production') {
  app.use(morgan('combined'));
} else {
  app.use(morgan('dev'));
}

// ===== MIDDLEWARES DE APLICACIÓN =====
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));
app.use('/img', express.static(path.join(__dirname, 'img')));
app.use('/views', express.static(path.join(__dirname, 'views')));

// ===== RUTAS API =====
app.use('/api/contact', contactRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: NODE_ENV,
    uptime: process.uptime()
  });
});

// API Info
app.get('/api', (req, res) => {
  res.json({
    message: '🚀 LitumStudio Portfolio API',
    version: '1.0.0',
    developer: 'LitumStudio Team',
    specialization: 'Web, Apps & Digital Solutions',
    endpoints: {
      contact: '/api/contact',
      projects: '/api/projects', 
      stats: '/api/stats',
      admin: '/api/admin',
      health: '/api/health'
    },
    documentation: '/api/docs'
  });
});

// ===== RUTAS FRONTEND =====
// Página principal
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Rutas de las páginas
app.get('/portfolio', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'galeria.html'));
});

app.get('/contacto', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'contacto.html'));
});

app.get('/presupuesto', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'presupuesto.html'));
});

// Manejo de rutas no encontradas para SPA
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ 
      error: 'Endpoint no encontrado',
      path: req.path 
    });
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ===== MIDDLEWARES DE ERROR =====
app.use(notFound);
app.use(errorHandler);

// ===== INICIAR SERVIDOR =====
const server = app.listen(PORT, () => {
  logger.info(`
  🚀 SERVIDOR INICIADO CORRECTAMENTE
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🏢 Studio: LitumStudio
  🔧 Especialización: Web, Apps & Digital Solutions
  🌍 URL: http://localhost:${PORT}
  📊 Entorno: ${NODE_ENV}
  ⏰ Iniciado: ${new Date().toLocaleString()}
  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});

// Manejo graceful de cierre del servidor
process.on('SIGTERM', () => {
  logger.info('SIGTERM recibido, cerrando servidor...');
  server.close(() => {
    logger.info('Servidor cerrado correctamente');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT recibido, cerrando servidor...');
  server.close(() => {
    logger.info('Servidor cerrado correctamente');
    process.exit(0);
  });
});

// Manejo de errores no capturados
process.on('uncaughtException', (err) => {
  logger.error('Error no capturado:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  logger.error('Promise rechazada no manejada:', err);
  server.close(() => {
    process.exit(1);
  });
});

module.exports = app;