/**
 * MIDDLEWARE NOT FOUND
 * Manejo de rutas no encontradas
 */

const notFound = (req, res, next) => {
  const message = `Ruta no encontrada: ${req.originalUrl}`;
  
  // Si es una petición API
  if (req.originalUrl.startsWith('/api/')) {
    return res.status(404).json({
      success: false,
      error: message,
      timestamp: new Date().toISOString()
    });
  }

  // Para rutas web, redirigir al frontend
  res.redirect('/');
};

module.exports = notFound;