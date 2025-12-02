const mysql = require('mysql2/promise');
const logger = require('../utils/logger');
require('dotenv').config();

const {
  DB_HOST = '127.0.0.1',
  DB_USER = 'litumstudio_user',
  DB_PASS = '',
  DB_NAME = 'litumstudio',
  DB_PORT = '3306',
  NODE_ENV = 'development',
} = process.env;

let pool;

async function initPool() {
  if (pool) return pool;
  pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASS,
    database: DB_NAME,
    port: Number(DB_PORT),
    waitForConnections: true,
    connectionLimit: NODE_ENV === 'production' ? 10 : 5,
    queueLimit: 0,
    dateStrings: true,
    charset: 'utf8mb4'
  });

  // Smoke test
  await pool.query('SELECT 1');
  logger.info('✅ Conectado a MySQL');

  // Auto create minimal schema if not exists
  await ensureSchema();
  return pool;
}

async function ensureSchema() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`CREATE TABLE IF NOT EXISTS contacts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(50) NOT NULL,
      email VARCHAR(120) NOT NULL,
      telefono VARCHAR(30),
      empresa VARCHAR(100),
      tipo_proyecto VARCHAR(30) NOT NULL,
      presupuesto VARCHAR(20) NOT NULL,
      presupuesto_numerico INT DEFAULT 0,
      tecnologias JSON,
      descripcion TEXT NOT NULL,
      tiempo_estimado VARCHAR(20),
      prioridad VARCHAR(10) NOT NULL DEFAULT 'media',
      estado VARCHAR(20) NOT NULL DEFAULT 'nuevo',
      ip VARCHAR(64) NOT NULL,
      user_agent VARCHAR(255),
      fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      fecha_contacto DATETIME,
      notas_admin TEXT
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);

    await conn.query(`CREATE TABLE IF NOT EXISTS projects (
      id INT AUTO_INCREMENT PRIMARY KEY,
      titulo VARCHAR(100) NOT NULL,
      descripcion_corta VARCHAR(200) NOT NULL,
      descripcion_completa TEXT NOT NULL,
      categoria VARCHAR(30) NOT NULL,
      subcategoria VARCHAR(50),
      tecnologias JSON,
      enlaces JSON,
      imagenes JSON,
      fecha_inicio DATE,
      fecha_finalizacion DATE,
      duracion_semanas INT,
      estado VARCHAR(20) DEFAULT 'planificacion',
      metricas JSON,
      caracteristicas JSON,
      desafios JSON,
      cliente JSON,
      es_destacado TINYINT(1) DEFAULT 0,
      es_publico TINYINT(1) DEFAULT 1,
      orden_visualizacion INT DEFAULT 0,
      tags JSON,
      vistas INT DEFAULT 0,
      fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
  } finally {
    conn.release();
  }
}

function getPool() {
  if (!pool) throw new Error('DB pool not initialized. Call initPool() first.');
  return pool;
}

module.exports = { initPool, getPool };
