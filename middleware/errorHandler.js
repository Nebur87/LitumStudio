/**
 * MIDDLEWARE DE MANEJO DE ERRORES
 * Manejo profesional de errores para el portfolio API
 */

const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  // Log del error
  logger.logError(err, {
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Error por defecto
  let error = { ...err };
  error.message = err.message;

  // Errores SQL
  if (err.code === 'ER_DUP_ENTRY') {
    const message = 'Recurso duplicado';
    error = { statusCode: 400, message };
  }

  if (err.code && err.code.startsWith('ER_')) {
    const message = 'Error de validación de datos';
    error = { statusCode: 400, message };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Token inválido';
    error = { statusCode: 401, message };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expirado';
    error = { statusCode: 401, message };
  }

  // Rate limit error
  if (err.status === 429) {
    const message = 'Demasiadas solicitudes';
    error = { statusCode: 429, message };
  }

  // Respuesta de error
  const response = {
    success: false,
    error: error.message || 'Error del servidor',
    timestamp: new Date().toISOString()
  };

  // En desarrollo, incluir stack trace
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    response.details = err;
  }

  res.status(error.statusCode || 500).json(response);
};

module.exports = errorHandler;