/**
 * RUTAS DE ADMINISTRACIÓN - LITUMSTUDIO
 * Endpoints para gestión administrativa del portfolio
 */

const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { getPool } = require('../config/db');
const emailService = require('../services/emailService');
const logger = require('../utils/logger');

const router = express.Router();

// Middleware de autenticación básica (expandir en producción)
const basicAuth = (req, res, next) => {
  const auth = req.headers.authorization;
  
  if (!auth || !auth.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).json({ 
      success: false, 
      error: 'Acceso no autorizado' 
    });
  }
  
  const credentials = Buffer.from(auth.slice(6), 'base64').toString().split(':');
  const username = credentials[0];
  const password = credentials[1];
  
  // Credenciales básicas (usar JWT en producción)
  if (username === 'admin' && password === (process.env.ADMIN_PASSWORD || 'litumstudio123')) {
    next();
  } else {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).json({ 
      success: false, 
      error: 'Credenciales incorrectas' 
    });
  }
};

/**
 * GET /api/admin/contacts
 * Listar todos los contactos con paginación y filtros
 */
router.get('/contacts', basicAuth, [
  query('page').optional().isInt({ min: 1 }).withMessage('Página debe ser un número positivo'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Límite debe ser entre 1 y 100'),
  query('estado').optional().isIn(['nuevo', 'contactado', 'en-proceso', 'presupuestado', 'cerrado', 'rechazado']),
  query('tipoProyecto').optional().isIn(['api-rest', 'webapp-fullstack', 'ecommerce', 'cms', 'integraciones', 'consultoria', 'otro']),
  query('prioridad').optional().isIn(['baja', 'media', 'alta', 'urgente'])
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Parámetros inválidos',
        details: errors.array()
      });
    }

    const {
      page = 1,
      limit = 20,
      estado,
      tipoProyecto,
      prioridad,
      search
    } = req.query;

    const pool = getPool();
    const where = [];
    const params = [];
    if (estado) { where.push('estado = ?'); params.push(estado); }
    if (tipoProyecto) { where.push('tipo_proyecto = ?'); params.push(tipoProyecto); }
    if (prioridad) { where.push('prioridad = ?'); params.push(prioridad); }
    if (search) {
      where.push('(nombre LIKE ? OR email LIKE ? OR empresa LIKE ? OR descripcion LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    const whereSQL = where.length ? ('WHERE ' + where.join(' AND ')) : '';
    const offset = (page - 1) * limit;
    const [contacts] = await pool.query(
      `SELECT id, nombre, email, telefono, empresa, tipo_proyecto AS tipoProyecto, presupuesto, tecnologias, descripcion, tiempo_estimado AS tiempoEstimado, prioridad, estado, fecha_creacion AS fechaCreacion
       FROM contacts ${whereSQL}
       ORDER BY fecha_creacion DESC
       LIMIT ? OFFSET ?`, [...params, Number(limit), Number(offset)]
    );
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM contacts ${whereSQL}`, params);
    const totalPages = Math.ceil(total / limit);

    res.json({
      success: true,
      data: {
        contacts,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/admin/contacts/:id
 * Obtener detalles de un contacto específico
 */
router.get('/contacts/:id', basicAuth, async (req, res, next) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, nombre, email, telefono, empresa, tipo_proyecto AS tipoProyecto, presupuesto, presupuesto_numerico AS presupuestoNumerico, tecnologias, descripcion, tiempo_estimado AS tiempoEstimado, prioridad, estado, ip, user_agent AS userAgent, fecha_creacion AS fechaCreacion, fecha_actualizacion AS fechaActualizacion, fecha_contacto AS fechaContacto, notas_admin AS notasAdmin FROM contacts WHERE id=? LIMIT 1`,
      [req.params.id]
    );
    const contact = rows[0];
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        error: 'Contacto no encontrado'
      });
    }

    res.json({
      success: true,
      data: contact
    });

  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/admin/contacts/:id/estado
 * Actualizar estado de un contacto
 */
router.patch('/contacts/:id/estado', basicAuth, [
  body('estado')
    .isIn(['nuevo', 'contactado', 'en-proceso', 'presupuestado', 'cerrado', 'rechazado'])
    .withMessage('Estado inválido'),
  body('notasAdmin')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Las notas no pueden exceder 500 caracteres')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Datos inválidos',
        details: errors.array()
      });
    }

    const { estado, notasAdmin } = req.body;
    const pool = getPool();
    // Set fecha_contacto if transitioning to contactado and not set yet
    await pool.query(
      `UPDATE contacts 
       SET estado = ?, notas_admin = COALESCE(?, notas_admin), 
           fecha_contacto = CASE WHEN ? = 'contactado' AND (fecha_contacto IS NULL) THEN NOW() ELSE fecha_contacto END,
           fecha_actualizacion = NOW()
       WHERE id = ?`, [estado, notasAdmin ?? null, estado, req.params.id]
    );
    const [rows] = await pool.query(
      `SELECT id, nombre, email, telefono, empresa, tipo_proyecto AS tipoProyecto, presupuesto, presupuesto_numerico AS presupuestoNumerico, tecnologias, descripcion, tiempo_estimado AS tiempoEstimado, prioridad, estado, ip, user_agent AS userAgent, fecha_creacion AS fechaCreacion, fecha_actualizacion AS fechaActualizacion, fecha_contacto AS fechaContacto, notas_admin AS notasAdmin FROM contacts WHERE id=? LIMIT 1`,
      [req.params.id]
    );
    const contact = rows[0];

    logger.logSuccess('Estado de contacto actualizado', {
      contactId: contact.id,
      nuevoEstado: estado,
      email: contact.email
    });

    res.json({
      success: true,
      data: contact
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/admin/dashboard
 * Estadísticas del dashboard administrativo
 */
router.get('/dashboard', basicAuth, async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));

    const pool = getPool();
    const [[{ totalContactos }]] = await pool.query(`SELECT COUNT(*) AS totalContactos FROM contacts`);
    const [[{ contactosEsteMes }]] = await pool.query(`SELECT COUNT(*) AS contactosEsteMes FROM contacts WHERE fecha_creacion >= ?`, [startOfMonth]);
    const [[{ contactosEstaSemana }]] = await pool.query(`SELECT COUNT(*) AS contactosEstaSemana FROM contacts WHERE fecha_creacion >= ?`, [startOfWeek]);
    const todayStart = new Date(new Date().setHours(0,0,0,0));
    const [[{ contactosHoy }]] = await pool.query(`SELECT COUNT(*) AS contactosHoy FROM contacts WHERE fecha_creacion >= ?`, [todayStart]);
    const [estadisticasPorEstadoRows] = await pool.query(`SELECT estado, COUNT(*) AS count FROM contacts GROUP BY estado`);
    const [estadisticasPorTipoRows] = await pool.query(`SELECT tipo_proyecto AS tipoProyecto, COUNT(*) AS count FROM contacts GROUP BY tipo_proyecto`);
    const [[{ promedio = 0 } = {}]] = await pool.query(`SELECT AVG(presupuesto_numerico) AS promedio FROM contacts`);

    // Contactos recientes (últimos 5)
    const [contactosRecientes] = await pool.query(
      `SELECT nombre, email, tipo_proyecto AS tipoProyecto, estado, prioridad, fecha_creacion AS fechaCreacion
       FROM contacts ORDER BY fecha_creacion DESC LIMIT 5`
    );

    // Tecnologías más solicitadas
    const [tecRows] = await pool.query(`SELECT tecnologias FROM contacts`);
    const tecMap = {};
    for (const r of tecRows) {
      let tecnologias = [];
      try { tecnologias = Array.isArray(r.tecnologias) ? r.tecnologias : JSON.parse(r.tecnologias || '[]'); } catch {}
      tecnologias.forEach(t => { tecMap[t] = (tecMap[t] || 0) + 1; });
    }
    const tecnologiasMasSolicitadas = Object.entries(tecMap)
      .sort((a,b)=> b[1]-a[1])
      .slice(0,10)
      .map(([tec, count]) => ({ _id: tec, count }));

    res.json({
      success: true,
      data: {
        resumen: {
          totalContactos,
          contactosEsteMes,
          contactosEstaSemana,
          contactosHoy,
          presupuestoPromedio: Math.round(promedio || 0)
        },
        estadisticasPorEstado: estadisticasPorEstadoRows.reduce((acc, item) => { acc[item.estado] = item.count; return acc; }, {}),
        estadisticasPorTipo: estadisticasPorTipoRows.reduce((acc, item) => { acc[item.tipoProyecto] = item.count; return acc; }, {}),
        contactosRecientes,
        tecnologiasMasSolicitadas: tecnologiasMasSolicitadas.map(item => ({
          tecnologia: item._id,
          count: item.count
        }))
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/admin/email/test
 * Enviar email de prueba
 */
router.post('/email/test', basicAuth, [
  body('email').isEmail().withMessage('Email inválido')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Email inválido',
        details: errors.array()
      });
    }

    const { email } = req.body;
    
    const result = await emailService.sendTestEmail(email);
    
    res.json({
      success: true,
      message: 'Email de prueba enviado correctamente',
      messageId: result.messageId
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/admin/export/contacts
 * Exportar contactos en formato CSV
 */
router.get('/export/contacts', basicAuth, async (req, res, next) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, nombre, email, telefono, empresa, tipo_proyecto AS tipoProyecto, presupuesto, prioridad, estado, tecnologias, fecha_creacion AS fechaCreacion, descripcion FROM contacts ORDER BY fecha_creacion DESC`
    );

    const csvHeaders = [
      'ID', 'Nombre', 'Email', 'Teléfono', 'Empresa',
      'Tipo Proyecto', 'Presupuesto', 'Prioridad', 'Estado',
      'Tecnologías', 'Fecha Creación', 'Descripción'
    ];

    const normalizeTec = (tec) => {
      try {
        if (Array.isArray(tec)) return tec;
        if (!tec) return [];
        const parsed = JSON.parse(tec);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    };

    const csvRows = rows.map(contact => {
      const tecnologias = normalizeTec(contact.tecnologias).join(', ');
      const fecha = contact.fechaCreacion ? new Date(contact.fechaCreacion).toISOString().split('T')[0] : '';
      const descripcion = (contact.descripcion || '').replace(/"/g, '""');
      return [
        contact.id,
        contact.nombre || '',
        contact.email || '',
        contact.telefono || '',
        contact.empresa || '',
        contact.tipoProyecto || '',
        contact.presupuesto || '',
        contact.prioridad || '',
        contact.estado || '',
        tecnologias,
        fecha,
        `"${descripcion}"`
      ];
    });

    const csvContent = [csvHeaders.join(','), ...csvRows.map(row => row.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="contactos-litumstudio-${new Date().toISOString().split('T')[0]}.csv"`);
    res.send(csvContent);
  } catch (error) {
    next(error);
  }
});

module.exports = router;