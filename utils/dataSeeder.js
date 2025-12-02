/**
 * SEEDER DE DATOS - LITUMSTUDIO
 * Script para poblar la base de datos con datos de ejemplo
 * Web, Apps & Digital Solutions
 */

const { initPool, getPool } = require('../config/db');
const logger = require('../utils/logger');

class DataSeeder {
  constructor() {
    this.proyectosEjemplo = [
      {
        titulo: "API REST E-commerce Escalable",
        descripcionCorta: "Sistema de comercio electrónico con microservicios, procesamiento de pagos y gestión de inventario en tiempo real.",
        descripcionCompleta: "Desarrollo completo de una API REST para plataforma e-commerce que maneja más de 10,000 productos y 500 pedidos diarios. Implementa arquitectura de microservicios con Node.js, autenticación JWT, procesamiento asíncrono de pagos con Stripe, y sistema de notificaciones en tiempo real con WebSockets.",
        categoria: "api-rest",
        subcategoria: "e-commerce",
        tecnologias: [
          { nombre: "Node.js", version: "18.x", tipo: "backend" },
          { nombre: "Express", version: "4.x", tipo: "backend" },
          { nombre: "MySQL", version: "8.x", tipo: "database" },
          { nombre: "Redis", version: "7.x", tipo: "database" },
          { nombre: "Docker", version: "latest", tipo: "deployment" },
          { nombre: "AWS", tipo: "deployment" }
        ],
        enlaces: {
          demo: "https://demo-ecommerce-api.litumstudio.dev",
          repositorio: "https://github.com/litumstudio/ecommerce-api",
          documentacion: "https://docs-ecommerce.litumstudio.dev"
        },
        imagenes: [
          {
            url: "/img/projects/ecommerce-api-dashboard.jpg",
            alt: "Dashboard administrativo del API E-commerce",
            tipo: "screenshot",
            esPrincipal: true
          },
          {
            url: "/img/projects/ecommerce-api-architecture.jpg",
            alt: "Diagrama de arquitectura de microservicios",
            tipo: "diagram",
            esPrincipal: false
          }
        ],
        fechaInicio: new Date("2024-01-15"),
        fechaFinalizacion: new Date("2024-04-20"),
        duracionSemanas: 14,
        estado: "completado",
        metricas: {
          lineasCodigo: 15420,
          commits: 187,
          issues: 23,
          pullRequests: 45,
          tests: 156,
          cobertura: 94
        },
        caracteristicas: [
          {
            titulo: "Microservicios",
            descripcion: "Arquitectura modular con servicios independientes para productos, usuarios, pedidos y pagos",
            icono: "fa-cubes"
          },
          {
            titulo: "Pagos Seguros",
            descripcion: "Integración completa con Stripe y PayPal, incluyendo webhooks y manejo de errores",
            icono: "fa-credit-card"
          },
          {
            titulo: "Tiempo Real",
            descripcion: "WebSockets para notificaciones instantáneas de estado de pedidos y chat de soporte",
            icono: "fa-bolt"
          }
        ],
        desafios: [
          {
            problema: "Escalabilidad durante picos de tráfico en Black Friday",
            solucion: "Implementación de load balancing con Nginx, cache distribuido con Redis y optimización de queries SQL/MySQL"
          },
          {
            problema: "Sincronización de inventario entre múltiples canales de venta",
            solucion: "Sistema de eventos asíncrono con message queues (Bull) y reconciliación automática de stock"
          }
        ],
        cliente: {
          nombre: "TechStore Solutions",
          tipo: "startup",
          industria: "E-commerce",
          testimonial: {
            texto: "LitumStudio desarrolló una solución que superó nuestras expectativas. El API maneja perfectamente nuestro crecimiento del 300% en ventas.",
            autor: "María González",
            cargo: "CTO",
            puntuacion: 5
          }
        },
        esDestacado: true,
        esPublico: true,
        ordenVisualizacion: 1,
        tags: ["ecommerce", "microservices", "payments", "scalable", "realtime"],
        vistas: 1247
      },
      {
        titulo: "Dashboard Analytics React + Node.js",
        descripcionCorta: "Plataforma de analytics en tiempo real con visualizaciones interactivas y reportes automatizados.",
        descripcionCompleta: "Desarrollo de una plataforma completa de analytics para startup fintech. Frontend en React con visualizaciones D3.js, backend Node.js con procesamiento de big data, y sistema de alertas automatizado. Maneja más de 1M de eventos diarios.",
        categoria: "webapp-fullstack",
        subcategoria: "analytics",
        tecnologias: [
          { nombre: "React", version: "18.x", tipo: "frontend" },
          { nombre: "TypeScript", version: "5.x", tipo: "frontend" },
          { nombre: "Node.js", version: "18.x", tipo: "backend" },
          { nombre: "PostgreSQL", version: "15.x", tipo: "database" },
          { nombre: "D3.js", version: "7.x", tipo: "frontend" },
          { nombre: "Vercel", tipo: "deployment" }
        ],
        enlaces: {
          demo: "https://analytics-demo.litumstudio.dev",
          documentacion: "https://docs-analytics.litumstudio.dev"
        },
        imagenes: [
          {
            url: "/img/projects/analytics-dashboard-main.jpg",
            alt: "Dashboard principal con métricas en tiempo real",
            tipo: "screenshot",
            esPrincipal: true
          }
        ],
        fechaInicio: new Date("2024-05-10"),
        fechaFinalizacion: new Date("2024-08-15"),
        duracionSemanas: 14,
        estado: "completado",
        metricas: {
          lineasCodigo: 22100,
          commits: 298,
          issues: 45,
          pullRequests: 67,
          tests: 234,
          cobertura: 89
        },
        caracteristicas: [
          {
            titulo: "Visualizaciones Interactivas",
            descripcion: "Gráficos dinámicos con D3.js y animaciones fluidas para mejor comprensión de datos",
            icono: "fa-chart-line"
          },
          {
            titulo: "Reportes Automatizados",
            descripcion: "Generación automática de reportes PDF y envío programado por email",
            icono: "fa-file-pdf"
          }
        ],
        cliente: {
          nombre: "FinanceFlow",
          tipo: "startup",
          industria: "Fintech",
          testimonial: {
            texto: "La plataforma transformó completamente cómo analizamos nuestros datos. Increíble trabajo del equipo LitumStudio.",
            autor: "Carlos Ruiz",
            cargo: "CEO",
            puntuacion: 5
          }
        },
        esDestacado: true,
        esPublico: true,
        ordenVisualizacion: 2,
        tags: ["react", "analytics", "realtime", "fintech", "dashboard"],
        vistas: 892
      },
      {
        titulo: "Sistema CMS Headless para Agencia",
        descripcionCorta: "CMS personalizado con API GraphQL, editor visual y multi-tenancy para gestión de múltiples sitios web.",
        descripcionCompleta: "Desarrollo de un sistema CMS headless desde cero para agencia digital. Incluye editor visual drag & drop, sistema de roles y permisos, API GraphQL optimizada, y capacidad de gestionar más de 50 sitios web desde una sola plataforma.",
        categoria: "cms",
        subcategoria: "headless",
        tecnologias: [
          { nombre: "Node.js", version: "18.x", tipo: "backend" },
          { nombre: "GraphQL", version: "16.x", tipo: "backend" },
          { nombre: "Vue.js", version: "3.x", tipo: "frontend" },
          { nombre: "MySQL", version: "8.x", tipo: "database" },
          { nombre: "AWS", tipo: "deployment" }
        ],
        enlaces: {
          demo: "https://cms-demo.litumstudio.dev"
        },
        imagenes: [
          {
            url: "/img/projects/cms-editor.jpg",
            alt: "Editor visual drag & drop del CMS",
            tipo: "screenshot",
            esPrincipal: true
          }
        ],
        fechaInicio: new Date("2024-02-01"),
        fechaFinalizacion: new Date("2024-06-30"),
        duracionSemanas: 20,
        estado: "completado",
        cliente: {
          nombre: "CreativeHub Agency",
          tipo: "pyme",
          industria: "Marketing Digital"
        },
        esDestacado: false,
        esPublico: true,
        ordenVisualizacion: 3,
        tags: ["cms", "headless", "graphql", "multi-tenant"],
        vistas: 567
      },
      {
        titulo: "App Móvil + Backend para Delivery",
        descripcionCorta: "Aplicación completa de delivery con geolocalización, pagos integrados y panel administrativo.",
        descripcionCompleta: "Desarrollo completo de ecosistema de delivery: app móvil React Native, backend Node.js, panel web para restaurantes y sistema de tracking en tiempo real. Integración con mapas, pagos y notificaciones push.",
        categoria: "mobile-app",
        tecnologias: [
          { nombre: "React Native", version: "0.72", tipo: "frontend" },
          { nombre: "Node.js", version: "18.x", tipo: "backend" },
          { nombre: "MySQL", version: "8.x", tipo: "database" },
          { nombre: "Socket.io", version: "4.x", tipo: "backend" }
        ],
        fechaInicio: new Date("2024-07-01"),
        fechaFinalizacion: new Date("2024-10-15"),
        estado: "completado",
        esDestacado: true,
        esPublico: true,
        ordenVisualizacion: 4,
        tags: ["mobile", "delivery", "geolocation", "realtime"],
        vistas: 1034
      },
      {
        titulo: "Integración ERP + E-commerce",
        descripcionCorta: "Sincronización automática entre sistema ERP legacy y tiendas online múltiples.",
        descripcionCompleta: "Desarrollo de middleware para integrar ERP SAP con múltiples plataformas e-commerce (Shopify, WooCommerce, Magento). Sincronización bidireccional de productos, inventario, pedidos y clientes en tiempo real.",
        categoria: "integraciones",
        tecnologias: [
          { nombre: "Node.js", version: "18.x", tipo: "backend" },
          { nombre: "SAP API", tipo: "other" },
          { nombre: "Shopify API", tipo: "other" },
          { nombre: "Redis", version: "7.x", tipo: "database" }
        ],
        fechaInicio: new Date("2024-03-15"),
        fechaFinalizacion: new Date("2024-05-30"),
        estado: "completado",
        cliente: {
          nombre: "RetailCorp",
          tipo: "corporativo",
          industria: "Retail"
        },
        esDestacado: false,
        esPublico: true,
        tags: ["integration", "erp", "ecommerce", "automation"],
        vistas: 423
      },
      {
        titulo: "Plataforma EdTech con Videoconferencia",
        descripcionCorta: "Sistema educativo online con clases virtuales, evaluaciones automáticas y gamificación.",
        descripcionCompleta: "Plataforma educativa completa con sistema de videoconferencias integrado, creación de cursos, evaluaciones automáticas, gamificación y analytics de progreso estudiantil. Soporta más de 1000 usuarios simultáneos.",
        categoria: "webapp-fullstack",
        subcategoria: "edtech",
        tecnologias: [
          { nombre: "Next.js", version: "13.x", tipo: "frontend" },
          { nombre: "Node.js", version: "18.x", tipo: "backend" },
          { nombre: "WebRTC", tipo: "frontend" },
          { nombre: "PostgreSQL", version: "15.x", tipo: "database" }
        ],
        fechaInicio: new Date("2024-08-01"),
        fechaFinalizacion: null, // Proyecto en desarrollo
        estado: "desarrollo",
        esDestacado: true,
        esPublico: true,
        ordenVisualizacion: 5,
        tags: ["edtech", "webrtc", "gamification", "education"],
        vistas: 678
      }
    ];

    this.contactosEjemplo = [
      {
        nombre: "Ana Martínez",
        email: "ana.martinez@techstartup.com",
        telefono: "+34 600 123 456",
        empresa: "TechStartup Solutions",
        tipoProyecto: "webapp-fullstack",
        presupuesto: "5000-10000",
        tecnologias: ["nodejs", "react", "mysql"],
        descripcion: "Necesitamos desarrollar una plataforma SaaS para gestión de inventarios con dashboard en tiempo real y API REST. El proyecto debe estar listo en 3 meses máximo.",
        tiempoEstimado: "2-3-meses",
        prioridad: "alta",
        estado: "contactado",
        ip: "192.168.1.100",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        fechaCreacion: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 días atrás
        fechaContacto: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        notasAdmin: "Cliente muy interesado, presupuesto confirmado. Seguimiento programado."
      },
      {
        nombre: "Carlos Rodríguez",
        email: "carlos@ecommercepro.es",
        telefono: "+34 610 987 654",
        empresa: "EcommercePro",
        tipoProyecto: "api-rest",
        presupuesto: "3000-5000",
        tecnologias: ["nodejs", "express", "mysql"],
        descripcion: "API para conectar nuestro sistema de facturación con múltiples marketplaces (Amazon, eBay, etc.). Necesitamos sincronización automática de productos y pedidos.",
        tiempoEstimado: "1-mes",
        prioridad: "media",
        estado: "presupuestado",
        ip: "192.168.1.101",
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15",
        fechaCreacion: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        fechaContacto: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)
      },
      {
        nombre: "Laura Fernández",
        email: "laura.f@digitalagency.com",
        telefono: "+34 620 456 789",
        empresa: "Digital Agency Barcelona",
        tipoProyecto: "cms",
        presupuesto: "10000+",
        tecnologias: ["nodejs", "vue", "mysql"],
        descripcion: "CMS headless para gestionar contenido de múltiples clientes. Necesitamos editor visual, sistema de permisos granular y API GraphQL.",
        tiempoEstimado: "3-6-meses",
        prioridad: "baja",
        estado: "nuevo",
        ip: "192.168.1.102",
        userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
        fechaCreacion: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
      {
        nombre: "Miguel Santos",
        email: "m.santos@consultoria.tech",
        empresa: "Consultoría Tech Solutions",
        tipoProyecto: "consultoria",
        presupuesto: "consultar",
        tecnologias: ["docker", "aws", "nodejs"],
        descripcion: "Auditoría de arquitectura y migración a microservicios de aplicación monolítica. Proyecto complejo que requiere análisis detallado.",
        tiempoEstimado: "2-3-meses",
        prioridad: "urgente",
        estado: "en-proceso",
        ip: "192.168.1.103",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101",
        fechaCreacion: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        fechaContacto: new Date(Date.now() - 18 * 60 * 60 * 1000),
        notasAdmin: "Cliente premium, proyecto de gran envergadura. Reunión técnica programada."
      },
      {
        nombre: "Sofia López",
        email: "sofia@fooddelivery.app",
        telefono: "+34 630 321 987",
        empresa: "FoodDelivery App",
        tipoProyecto: "integraciones",
        presupuesto: "3000-5000",
        tecnologias: ["nodejs", "mysql", "react"],
        descripcion: "Integración con APIs de pago (Stripe, PayPal) y servicios de geolocalización para app de delivery existente.",
        tiempoEstimado: "1-2-semanas",
        prioridad: "alta",
        estado: "cerrado",
        ip: "192.168.1.104",
        fechaCreacion: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        fechaContacto: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
        notasAdmin: "Proyecto completado exitosamente. Cliente muy satisfecho."
      }
    ];
  }

  async conectarDB() {
    try {
      await initPool();
      logger.info('🔗 Conectado a MySQL para seeding');
    } catch (error) {
      logger.error('Error conectando a MySQL:', error);
      throw error;
    }
  }

  async limpiarColecciones() {
    try {
      const pool = getPool();
      await pool.query('DELETE FROM projects');
      await pool.query('DELETE FROM contacts');
      logger.info('🧹 Tablas limpiadas');
    } catch (error) {
      logger.error('Error limpiando tablas:', error);
      throw error;
    }
  }

  async crearProyectos() {
    try {
      const pool = getPool();
      let count = 0;
      for (const p of this.proyectosEjemplo) {
        await pool.execute(
          `INSERT INTO projects 
            (titulo, descripcion_corta, descripcion_completa, categoria, subcategoria, tecnologias, enlaces, imagenes, fecha_inicio, fecha_finalizacion, duracion_semanas, estado, metricas, caracteristicas, desafios, cliente, es_destacado, es_publico, orden_visualizacion, tags, vistas, fecha_creacion)
           VALUES (?, ?, ?, ?, ?, CAST(? AS JSON), CAST(? AS JSON), CAST(? AS JSON), ?, ?, ?, ?, CAST(? AS JSON), CAST(? AS JSON), CAST(? AS JSON), CAST(? AS JSON), ?, ?, ?, CAST(? AS JSON), ?, NOW())`,
          [
            p.titulo,
            p.descripcionCorta,
            p.descripcionCompleta,
            p.categoria,
            p.subcategoria || null,
            JSON.stringify(p.tecnologias || []),
            JSON.stringify(p.enlaces || null),
            JSON.stringify(p.imagenes || []),
            p.fechaInicio ? new Date(p.fechaInicio) : null,
            p.fechaFinalizacion ? new Date(p.fechaFinalizacion) : null,
            p.duracionSemanas || null,
            p.estado || 'planificacion',
            JSON.stringify(p.metricas || null),
            JSON.stringify(p.caracteristicas || []),
            JSON.stringify(p.desafios || []),
            JSON.stringify(p.cliente || null),
            p.esDestacado ? 1 : 0,
            p.esPublico ? 1 : 1,
            p.ordenVisualizacion || 0,
            JSON.stringify(p.tags || []),
            p.vistas || 0
          ]
        );
        count++;
      }
      logger.info(`✅ ${count} proyectos creados`);
      return { count };
    } catch (error) {
      logger.error('Error creando proyectos:', error);
      throw error;
    }
  }

  async crearContactos() {
    try {
      const pool = getPool();
      let count = 0;
      for (const c of this.contactosEjemplo) {
        const presupuestoNumerico = (
          c.presupuesto === '1000-3000' ? 2000 :
          c.presupuesto === '3000-5000' ? 4000 :
          c.presupuesto === '5000-10000' ? 7500 :
          c.presupuesto === '10000+' ? 15000 :
          5000
        );
        await pool.execute(
          `INSERT INTO contacts 
            (nombre, email, telefono, empresa, tipo_proyecto, presupuesto, presupuesto_numerico, tecnologias, descripcion, tiempo_estimado, prioridad, estado, ip, user_agent, fecha_creacion, fecha_contacto, notas_admin)
           VALUES (?, ?, ?, ?, ?, ?, ?, CAST(? AS JSON), ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            c.nombre,
            c.email,
            c.telefono || null,
            c.empresa || null,
            c.tipoProyecto,
            c.presupuesto,
            presupuestoNumerico,
            JSON.stringify(c.tecnologias || []),
            c.descripcion,
            c.tiempoEstimado || null,
            c.prioridad || 'media',
            c.estado || 'nuevo',
            c.ip || '127.0.0.1',
            c.userAgent || null,
            c.fechaCreacion ? new Date(c.fechaCreacion) : new Date(),
            c.fechaContacto ? new Date(c.fechaContacto) : null,
            c.notasAdmin || null
          ]
        );
        count++;
      }
      logger.info(`✅ ${count} contactos creados`);
      return { count };
    } catch (error) {
      logger.error('Error creando contactos:', error);
      throw error;
    }
  }

  async ejecutarSeeding(limpiar = false) {
    try {
      logger.info('🌱 Iniciando seeding de datos...');
      
      await this.conectarDB();
      
      if (limpiar) {
        await this.limpiarColecciones();
      }
      
      const proyectos = await this.crearProyectos();
      const contactos = await this.crearContactos();
      
      logger.info(`
      🎉 SEEDING COMPLETADO
      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      📊 Proyectos: ${proyectos.count}
      📞 Contactos: ${contactos.count}
      🗄️  Base de datos: Lista para producción
      ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
      `);
      
      return { proyectos, contactos };
    } catch (error) {
      logger.error('❌ Error en seeding:', error);
      throw error;
    }
  }
}

module.exports = DataSeeder;