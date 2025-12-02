/**
 * LOGGER PROFESIONAL - LITUMSTUDIO
 * Sistema de logging con colores y timestamps para desarrollo y producción
 */

const winston = require('winston');
const path = require('path');

// Colores para diferentes niveles
const colors = {
  error: '\x1b[31m', // Rojo
  warn: '\x1b[33m',  // Amarillo
  info: '\x1b[36m',  // Cian
  debug: '\x1b[90m', // Gris
  reset: '\x1b[0m'   // Reset
};

// Formatter personalizado para consola
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const color = colors[level] || colors.info;
    const metaStr = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
    return `${color}[${timestamp}] ${level.toUpperCase()}:${colors.reset} ${message}${metaStr}`;
  })
);

// Configuración del logger
const loggerConfig = {
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { 
    service: 'litumstudio-api',
    developer: 'LitumStudio'
  },
  transports: [
    // Consola con colores
    new winston.transports.Console({
      format: consoleFormat
    })
  ]
};

// En producción, agregar logs a archivo
if (process.env.NODE_ENV === 'production') {
  // Crear directorio de logs si no existe
  const logsDir = path.join(process.cwd(), 'logs');
  
  loggerConfig.transports.push(
    // Archivo para todos los logs
    new winston.transports.File({
      filename: path.join(logsDir, 'app.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    // Archivo solo para errores
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB  
      maxFiles: 5
    })
  );
}

// Crear logger
const logger = winston.createLogger(loggerConfig);

// Función helper para logs con contexto
logger.logWithContext = (level, message, context = {}) => {
  logger.log(level, message, context);
};

// Función para log de requests HTTP
logger.logRequest = (req, res, responseTime) => {
  const logData = {
    method: req.method,
    url: req.url,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('User-Agent'),
    statusCode: res.statusCode,
    responseTime: `${responseTime}ms`,
    timestamp: new Date().toISOString()
  };
  
  if (res.statusCode >= 400) {
    logger.error('HTTP Request Error', logData);
  } else {
    logger.info('HTTP Request', logData);
  }
};

// Función para log de errores con stack
logger.logError = (error, context = {}) => {
  logger.error('Application Error', {
    message: error.message,
    stack: error.stack,
    name: error.name,
    ...context
  });
};

// Función para log de éxito en operaciones importantes
logger.logSuccess = (operation, data = {}) => {
  logger.info(`✅ ${operation}`, data);
};

// Función para log de inicio de operaciones
logger.logStart = (operation, data = {}) => {
  logger.info(`🚀 Iniciando ${operation}`, data);
};

module.exports = logger;