/**
 * RUTAS DE PROYECTOS - LITUMSTUDIO
 * Endpoints para gestión del portfolio de proyectos
 * Web, Apps & Digital Solutions
 */

const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { getPool } = require('../config/db');
const logger = require('../utils/logger');

const router = express.Router();

/**
 * GET /api/projects
 * Obtener proyectos públicos con filtros y paginación
 */
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Página debe ser un número positivo'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Límite debe ser entre 1 y 50'),
  query('categoria').optional().isIn(['api-rest', 'webapp-fullstack', 'ecommerce', 'cms', 'integraciones', 'mobile-app', 'otro']),
  query('tecnologia').optional().isString().trim(),
  query('destacados').optional().isBoolean(),
  query('search').optional().isString().trim().isLength({ max: 100 })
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
      limit = 12,
      categoria,
      tecnologia,
      destacados,
      search
    } = req.query;

    const pool = getPool();
    const skip = (page - 1) * limit;
    const where = ['es_publico = 1'];
    const params = [];
    if (categoria) { where.push('categoria = ?'); params.push(categoria); }
    if (destacados === 'true') { where.push('es_destacado = 1'); }
    if (tecnologia) { where.push("JSON_SEARCH(tecnologias, 'all', ?) IS NOT NULL"); params.push(`%${tecnologia}%`); }
    if (search) {
      where.push('('+
        'titulo LIKE ? OR descripcion_corta LIKE ? OR '+
        "JSON_SEARCH(tags, 'all', ?) IS NOT NULL OR "+
        "JSON_SEARCH(tecnologias, 'all', ?) IS NOT NULL)"
      );
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    const whereSQL = where.length ? ('WHERE ' + where.join(' AND ')) : '';

    const [projectsRows] = await pool.query(
      `SELECT id, titulo, descripcion_corta, categoria, tecnologias, enlaces, imagenes, fecha_finalizacion, vistas, es_destacado, orden_visualizacion
       FROM projects
       ${whereSQL}
       ORDER BY es_destacado DESC, orden_visualizacion DESC, fecha_finalizacion DESC
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), Number(skip)]
    );

    const [[{ total } = { total: 0 }]] = await pool.query(
      `SELECT COUNT(*) as total FROM projects ${whereSQL}`,
      params
    );
    const totalPages = Math.ceil(total / limit);

    const projectIds = projectsRows.map(p => p.id);
    if (projectIds.length) {
      await pool.query(`UPDATE projects SET vistas = vistas + 1 WHERE id IN (${projectIds.map(()=>'?').join(',')})`, projectIds);
    }

    res.json({
      success: true,
      data: {
        projects: projectsRows.map(project => {
          let imagenes = [];
          let tecnologias = [];
          try { imagenes = Array.isArray(project.imagenes) ? project.imagenes : JSON.parse(project.imagenes || '[]'); } catch {}
          try { tecnologias = Array.isArray(project.tecnologias) ? project.tecnologias : JSON.parse(project.tecnologias || '[]'); } catch {}
          const imagenPrincipal = imagenes.find(img => img.esPrincipal) || imagenes[0] || null;
          return {
            _id: project.id,
            titulo: project.titulo,
            descripcionCorta: project.descripcion_corta,
            categoria: project.categoria,
            tecnologias,
            enlaces: project.enlaces && typeof project.enlaces === 'string' ? JSON.parse(project.enlaces) : project.enlaces,
            vistas: project.vistas,
            imagenes,
            imagenPrincipal,
            tecnologiasResumen: tecnologias.slice(0,4),
            fechaFormateada: project.fecha_finalizacion ? new Date(project.fecha_finalizacion).getFullYear() : 'En desarrollo'
          };
        }),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1
        },
        filtros: {
          categoria,
          tecnologia,
          destacados: destacados === 'true',
          search
        }
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/projects/destacados
 * Obtener proyectos destacados para la homepage
 */
router.get('/destacados', async (req, res, next) => {
  try {
    const { limit = 6 } = req.query;

    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, titulo, descripcion_corta, categoria, tecnologias, enlaces, imagenes, vistas, fecha_finalizacion
       FROM projects WHERE es_publico=1 AND es_destacado=1
       ORDER BY orden_visualizacion DESC, fecha_finalizacion DESC
       LIMIT ?`, [Number(limit)]
    );

    res.json({
      success: true,
      data: rows.map(project => {
        let tecnologias = [];
        let imagenes = [];
        try { tecnologias = Array.isArray(project.tecnologias) ? project.tecnologias : JSON.parse(project.tecnologias || '[]'); } catch {}
        try { imagenes = Array.isArray(project.imagenes) ? project.imagenes : JSON.parse(project.imagenes || '[]'); } catch {}
        const imagenPrincipal = imagenes.find(img => img.esPrincipal) || imagenes[0] || null;
        const enlaces = project.enlaces && typeof project.enlaces === 'string' ? JSON.parse(project.enlaces) : project.enlaces;
        return {
          _id: project.id,
          titulo: project.titulo,
          descripcionCorta: project.descripcion_corta,
          categoria: project.categoria,
          imagenPrincipal,
          tecnologias: tecnologias.slice(0,3),
          enlaces,
          vistas: project.vistas,
          fechaFormateada: project.fecha_finalizacion ? new Date(project.fecha_finalizacion).getFullYear() : 'En desarrollo'
        };
      })
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/projects/categorias
 * Obtener estadísticas por categorías
 */
router.get('/categorias', async (req, res, next) => {
  try {
    const pool = getPool();
    const [all] = await pool.query(
      `SELECT id, titulo, categoria, imagenes FROM projects WHERE es_publico=1`
    );

    const byCat = all.reduce((acc, p) => {
      let imagenes = [];
      try { imagenes = Array.isArray(p.imagenes) ? p.imagenes : JSON.parse(p.imagenes || '[]'); } catch {}
      const item = { _id: p.id, titulo: p.titulo, imagenPrincipal: imagenes[0] || null };
      acc[p.categoria] = acc[p.categoria] || { count: 0, proyectos: [] };
      acc[p.categoria].count += 1;
      if (acc[p.categoria].proyectos.length < 3) acc[p.categoria].proyectos.push(item);
      return acc;
    }, {});

    const categoriasFormateadas = Object.entries(byCat)
      .map(([key, val]) => ({
        categoria: key,
        count: val.count,
        nombre: {
          'api-rest': 'APIs REST',
          'webapp-fullstack': 'Web Apps Full Stack',
          'ecommerce': 'E-commerce',
          'cms': 'Sistemas CMS',
          'integraciones': 'Integraciones',
          'mobile-app': 'Apps Móviles',
          'otro': 'Otros Proyectos'
        }[key] || key,
        proyectosMuestra: val.proyectos
      }))
      .sort((a,b) => b.count - a.count);

    res.json({
      success: true,
      data: categoriasFormateadas
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/projects/tecnologias
 * Obtener tecnologías más utilizadas
 */
router.get('/tecnologias', async (req, res, next) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(`SELECT titulo, tecnologias FROM projects WHERE es_publico=1`);
    const map = {};
    for (const r of rows) {
      let tecnologias = [];
      try { tecnologias = Array.isArray(r.tecnologias) ? r.tecnologias : JSON.parse(r.tecnologias || '[]'); } catch {}
      tecnologias.forEach(t => {
        const nombre = t.nombre || String(t);
        const tipo = t.tipo || 'other';
        const key = `${nombre}||${tipo}`;
        if (!map[key]) map[key] = { nombre, tipo, count: 0, proyectos: new Set() };
        map[key].count += 1;
        map[key].proyectos.add(r.titulo);
      });
    }
    const tecnologiasFormateadas = Object.values(map)
      .map(x => ({ nombre: x.nombre, tipo: x.tipo, count: x.count, proyectosEjemplo: Array.from(x.proyectos).slice(0,3) }))
      .sort((a,b)=> b.count-a.count)
      .slice(0,20);
    const porTipo = tecnologiasFormateadas.reduce((acc, t) => { (acc[t.tipo] = acc[t.tipo] || []).push(t); return acc; }, {});

    res.json({
      success: true,
      data: {
        todas: tecnologiasFormateadas,
        porTipo
      }
    });

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/projects/:id
 * Obtener detalles completos de un proyecto
 */
router.get('/:id', async (req, res, next) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT * FROM projects WHERE id=? AND es_publico=1 LIMIT 1`,
      [req.params.id]
    );
    const projectRow = rows[0];

    if (!projectRow) {
      return res.status(404).json({
        success: false,
        error: 'Proyecto no encontrado'
      });
    }

    await pool.query('UPDATE projects SET vistas = vistas + 1 WHERE id=?', [req.params.id]);

    const [relRows] = await pool.query(
      `SELECT id, titulo, descripcion_corta, imagenes, categoria, tecnologias FROM projects
       WHERE id <> ? AND categoria = ? AND es_publico=1 LIMIT 3`,
      [req.params.id, projectRow.categoria]
    );

    const project = (() => {
      let tecnologias = [], imagenes = [], enlaces = null, cliente = null, metricas=null, caracteristicas=null, desafios=null, tags=null;
      try { tecnologias = Array.isArray(projectRow.tecnologias) ? projectRow.tecnologias : JSON.parse(projectRow.tecnologias || '[]'); } catch {}
      try { imagenes = Array.isArray(projectRow.imagenes) ? projectRow.imagenes : JSON.parse(projectRow.imagenes || '[]'); } catch {}
      try { enlaces = typeof projectRow.enlaces === 'string' ? JSON.parse(projectRow.enlaces) : projectRow.enlaces; } catch {}
      try { cliente = typeof projectRow.cliente === 'string' ? JSON.parse(projectRow.cliente) : projectRow.cliente; } catch {}
      try { metricas = typeof projectRow.metricas === 'string' ? JSON.parse(projectRow.metricas) : projectRow.metricas; } catch {}
      try { caracteristicas = typeof projectRow.caracteristicas === 'string' ? JSON.parse(projectRow.caracteristicas) : projectRow.caracteristicas; } catch {}
      try { desafios = typeof projectRow.desafios === 'string' ? JSON.parse(projectRow.desafios) : projectRow.desafios; } catch {}
      try { tags = Array.isArray(projectRow.tags) ? projectRow.tags : JSON.parse(projectRow.tags || '[]'); } catch {}
      return {
        _id: projectRow.id,
        titulo: projectRow.titulo,
        descripcionCorta: projectRow.descripcion_corta,
        descripcionCompleta: projectRow.descripcion_completa,
        categoria: projectRow.categoria,
        subcategoria: projectRow.subcategoria,
        tecnologias,
        enlaces,
        imagenes,
        fechaInicio: projectRow.fecha_inicio,
        fechaFinalizacion: projectRow.fecha_finalizacion,
        duracionSemanas: projectRow.duracion_semanas,
        estado: projectRow.estado,
        metricas,
        caracteristicas,
        desafios,
        cliente,
        esDestacado: !!projectRow.es_destacado,
        esPublico: !!projectRow.es_publico,
        ordenVisualizacion: projectRow.orden_visualizacion,
        tags,
        vistas: projectRow.vistas
      };
    })();

    const proyectosRelacionados = relRows.map(rel => {
      let imagenes = [];
      let tecnologias = [];
      try { imagenes = Array.isArray(rel.imagenes) ? rel.imagenes : JSON.parse(rel.imagenes || '[]'); } catch {}
      try { tecnologias = Array.isArray(rel.tecnologias) ? rel.tecnologias : JSON.parse(rel.tecnologias || '[]'); } catch {}
      return {
        _id: rel.id,
        titulo: rel.titulo,
        descripcionCorta: rel.descripcion_corta,
        categoria: rel.categoria,
        tecnologias,
        imagenes,
        imagenPrincipal: imagenes.find(img => img.esPrincipal) || imagenes[0] || null
      };
    });

    const projectData = {
      ...project,
      imagenPrincipal: (project.imagenes || []).find(img => img.esPrincipal) || (project.imagenes || [])[0] || null,
      tecnologiasPorTipo: (project.tecnologias || []).reduce((acc, tech) => {
        const tipo = tech.tipo || 'other';
        if (!acc[tipo]) acc[tipo] = [];
        acc[tipo].push(tech);
        return acc;
      }, {}),
      duracionCalculada: project.fechaInicio && project.fechaFinalizacion ?
        Math.ceil((new Date(project.fechaFinalizacion) - new Date(project.fechaInicio)) / (1000 * 60 * 60 * 24 * 7)) :
        project.duracionSemanas,
      fechaFormateada: {
        inicio: project.fechaInicio ? new Date(project.fechaInicio).toLocaleDateString('es-ES') : null,
        finalizacion: project.fechaFinalizacion ? new Date(project.fechaFinalizacion).toLocaleDateString('es-ES') : null
      },
      proyectosRelacionados
    };

    res.json({
      success: true,
      data: projectData
    });

  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/projects/buscar
 * Búsqueda avanzada de proyectos
 */
router.post('/buscar', [
  body('query').optional().isString().trim().isLength({ max: 100 }),
  body('filtros').optional().isObject(),
  body('ordenar').optional().isIn(['reciente', 'antiguo', 'vistas', 'alfabetico'])
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Parámetros de búsqueda inválidos',
        details: errors.array()
      });
    }

    const { query: searchQuery, filtros = {}, ordenar = 'reciente' } = req.body;

    const pool = getPool();
    const where = ['es_publico=1'];
    const params = [];
    if (searchQuery) {
      where.push('(titulo LIKE ? OR descripcion_corta LIKE ? OR JSON_SEARCH(tags, "all", ?) IS NOT NULL OR JSON_SEARCH(tecnologias, "all", ?) IS NOT NULL)');
      params.push(`%${searchQuery}%`, `%${searchQuery}%`, `%${searchQuery}%`, `%${searchQuery}%`);
    }
    if (filtros.categorias && filtros.categorias.length) {
      where.push(`categoria IN (${filtros.categorias.map(()=>'?').join(',')})`);
      params.push(...filtros.categorias);
    }
    if (filtros.tecnologias && filtros.tecnologias.length) {
      where.push('(' + filtros.tecnologias.map(()=>"JSON_SEARCH(tecnologias, 'all', ?)").join(' OR ') + ')');
      filtros.tecnologias.forEach(t => params.push(`%${t}%`));
    }
    if (filtros.fechaDesde || filtros.fechaHasta) {
      if (filtros.fechaDesde) { where.push('fecha_finalizacion >= ?'); params.push(filtros.fechaDesde); }
      if (filtros.fechaHasta) { where.push('fecha_finalizacion <= ?'); params.push(filtros.fechaHasta); }
    }

    let orderSQL = 'fecha_finalizacion DESC, fecha_creacion DESC';
    switch (ordenar) {
      case 'antiguo':
        orderSQL = 'fecha_finalizacion ASC, fecha_creacion ASC';
        break;
      case 'vistas':
        orderSQL = 'vistas DESC';
        break;
      case 'alfabetico':
        orderSQL = 'titulo ASC';
        break;
    }

    const [rows] = await pool.query(
      `SELECT id, titulo, descripcion_corta, imagenes, tecnologias FROM projects WHERE ${where.join(' AND ')} ORDER BY ${orderSQL} LIMIT 50`,
      params
    );

    res.json({
      success: true,
      data: {
        resultados: rows.length,
        proyectos: rows.map(p => {
          let imagenes = [];
          try { imagenes = Array.isArray(p.imagenes) ? p.imagenes : JSON.parse(p.imagenes || '[]'); } catch {}
          const imagenPrincipal = imagenes.find(img => img.esPrincipal) || imagenes[0] || null;
          return {
            _id: p.id,
            titulo: p.titulo,
            descripcionCorta: p.descripcion_corta,
            imagenes,
            imagenPrincipal,
            relevancia: searchQuery ? (p.titulo.toLowerCase().includes(searchQuery.toLowerCase()) ? 'alta' : 'media') : 'normal'
          };
        }),
        filtrosAplicados: filtros,
        ordenamiento: ordenar
      }
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;