/**
 * RUTAS DE CONTACTO - LITUMSTUDIO
 * Endpoints profesionales para formulario de contacto
 * Web, Apps & Digital Solutions
 */

const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const { getPool } = require('../config/db');
const emailService = require('../services/emailService');
const { sendMail } = require('../services/mailer');
const logger = require('../utils/logger');

const router = express.Router();

// Rate limiting específico para contacto
const contactRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 3, // máximo 3 envíos por hora
  message: {
    success: false,
    error: 'Demasiados formularios enviados. Intenta de nuevo en 1 hora.'
  }
});

// Validaciones del formulario
const contactValidation = [
  body('nombre')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres')
    .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
    .withMessage('El nombre solo puede contener letras'),
  
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email inválido')
    .normalizeEmail(),
  
  body('telefono')
    .optional()
    .trim()
    .matches(/^[\+]?[\d\s\-\(\)]{9,20}$/)
    .withMessage('Teléfono inválido'),
  
  body('empresa')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('El nombre de empresa no puede exceder 100 caracteres'),
  
  body('tipoProyecto')
    .isIn(['api-rest', 'webapp-fullstack', 'ecommerce', 'cms', 'integraciones', 'consultoria', 'otro'])
    .withMessage('Tipo de proyecto inválido'),
  
  body('presupuesto')
    .isIn(['1000-3000', '3000-5000', '5000-10000', '10000+', 'consultar'])
    .withMessage('Rango de presupuesto inválido'),
  
  body('tecnologias')
    .isArray({ min: 1 })
    .withMessage('Selecciona al menos una tecnología'),
  
  body('tecnologias.*')
    .isIn(['nodejs', 'express', 'mysql', 'react', 'vue', 'docker', 'aws', 'heroku', 'vercel'])
    .withMessage('Tecnología inválida'),
  
  body('descripcion')
    .trim()
    .isLength({ min: 20, max: 1000 })
    .withMessage('La descripción debe tener entre 20 y 1000 caracteres'),
  
  body('tiempoEstimado')
    .optional()
    .isIn(['1-2-semanas', '1-mes', '2-3-meses', '3-6-meses', 'mas-6-meses'])
    .withMessage('Tiempo estimado inválido'),
  
  body('prioridad')
    .isIn(['baja', 'media', 'alta', 'urgente'])
    .withMessage('Prioridad inválida')
];

/**
 * POST /api/contact
 * Enviar formulario de contacto
 */
router.post('/', contactRateLimit, contactValidation, async (req, res, next) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: errors.array()
      });
    }

    const {
      nombre,
      email,
      telefono,
      empresa,
      tipoProyecto,
      presupuesto,
      tecnologias,
      descripcion,
      tiempoEstimado,
      prioridad
    } = req.body;

    // Mapear y calcular campos
    const presupuestoNumerico = (
      presupuesto === '1000-3000' ? 2000 :
      presupuesto === '3000-5000' ? 4000 :
      presupuesto === '5000-10000' ? 7500 :
      presupuesto === '10000+' ? 15000 :
      5000
    );

    const pool = getPool();
    const [result] = await pool.execute(
      `INSERT INTO contacts 
        (nombre, email, telefono, empresa, tipo_proyecto, presupuesto, presupuesto_numerico, tecnologias, descripcion, tiempo_estimado, prioridad, estado, ip, user_agent, fecha_creacion)
       VALUES (?, ?, ?, ?, ?, ?, ?, CAST(? AS JSON), ?, ?, ?, 'nuevo', ?, ?, NOW())`,
      [
        nombre,
        email,
        telefono || null,
        empresa || null,
        tipoProyecto,
        presupuesto,
        presupuestoNumerico,
        JSON.stringify(tecnologias || []),
        descripcion,
        tiempoEstimado || null,
        prioridad,
        (req.headers['x-forwarded-for'] || req.ip || '').toString(),
        req.get('User-Agent') || null
      ]
    );

    const contactId = result.insertId;
    const createdContact = {
      id: contactId,
      nombre,
      email,
      telefono: telefono || null,
      empresa: empresa || null,
      tipoProyecto,
      presupuesto,
      presupuestoNumerico,
      tecnologias,
      descripcion,
      tiempoEstimado: tiempoEstimado || null,
      prioridad,
      estado: 'nuevo',
      ip: (req.headers['x-forwarded-for'] || req.ip || '').toString(),
      userAgent: req.get('User-Agent') || null,
      fechaCreacion: new Date().toISOString()
    };

    // Enviar emails de notificación y auto-respuesta
    try {
      // Preparar plantillas HTML con el servicio existente
      const adminHtml = emailService.getContactNotificationTemplate(createdContact);
      const clientHtml = emailService.getAutoReplyTemplate(nombre, createdContact);

      // Enviar usando el nuevo mailer
      await sendMail(process.env.ADMIN_EMAIL || 'litumstudio@litum3d.com', `🚀 Nuevo Contacto: ${tipoProyecto.toUpperCase()} - ${presupuesto}`, adminHtml);
      await sendMail(email, '✨ Gracias por contactar con LitumStudio - Te responderemos pronto', clientHtml);

      logger.logSuccess('Emails enviados correctamente', {
        contactId,
        adminNotification: true,
        clientAutoReply: true
      });
    } catch (emailError) {
      logger.error('Error enviando emails:', emailError);
      // No fallar la request si el email falla, pero registrar el error
    }

    logger.logSuccess('Nuevo contacto recibido', {
      id: contactId,
      nombre,
      email,
      tipoProyecto,
      presupuesto
    });

    res.status(201).json({
      success: true,
      message: '¡Formulario enviado correctamente! Te contactaré pronto.',
      contactId
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/contact/stats
 * Estadísticas de contactos (público)
 */
router.get('/stats', async (req, res, next) => {
  try {
    const pool = getPool();
    const [[counters]] = await pool.query(
      'SELECT COUNT(*) AS totalContactos, AVG(presupuesto_numerico) AS promedioPresupuesto FROM contacts'
    );

    // Get technologies json and flatten
    const [rows] = await pool.query('SELECT tecnologias FROM contacts');
    const tecnologiasCount = {};
    for (const r of rows) {
      if (!r.tecnologias) continue;
      let list = [];
      try { list = Array.isArray(r.tecnologias) ? r.tecnologias : JSON.parse(r.tecnologias); } catch {}
      (list || []).forEach(t => {
        tecnologiasCount[t] = (tecnologiasCount[t] || 0) + 1;
      });
    }
    const topTecnologias = Object.entries(tecnologiasCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tecnologia, count]) => ({ tecnologia, count }));

    res.json({
      success: true,
      data: {
        totalContactos: counters.totalContactos || 0,
        promedioPresupuesto: Math.round(counters.promedioPresupuesto || 0),
        topTecnologias,
        ultimaActualizacion: new Date().toISOString()
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/contact/validate
 * Validar datos del formulario sin enviar
 */
router.post('/validate', contactValidation, (req, res) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      valid: false,
      errors: errors.array()
    });
  }

  res.json({
    success: true,
    valid: true,
    message: 'Datos válidos'
  });
});

module.exports = router;