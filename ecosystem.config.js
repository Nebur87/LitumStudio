module.exports = {
  apps: [{
    name: 'litumstudio-portfolio',
    script: 'server.js',
    instances: 'max',
    exec_mode: 'cluster',
    
    // Variables de entorno
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },

    // Configuración de reinicio
    max_memory_restart: '1G',
    min_uptime: '10s',
    max_restarts: 10,
    restart_delay: 4000,

    // Configuración de logs
    log_file: './logs/combined.log',
    out_file: './logs/out.log',
    error_file: './logs/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,

    // Configuración de monitoreo
    pmx: true,
    
    // Autorestart en cambios de archivo (solo para desarrollo)
    watch: false,
    ignore_watch: ["node_modules", "logs", "uploads"],

    // Configuración de tiempo
    time: true,
    
    // Configuración de instancias
    instance_var: 'INSTANCE_ID',
    
    // Configuración de salud
    kill_timeout: 5000,
    listen_timeout: 8000,
    
    // Variables de entorno específicas
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000,
      INSTANCE_NAME: 'litumstudio-prod'
    },
    
    env_development: {
      NODE_ENV: 'development',
      PORT: 3001,
      INSTANCE_NAME: 'litumstudio-dev'
    }
  }],

  deploy: {
    production: {
      user: 'root',
      host: 'your-vps-ip',
      ref: 'origin/main',
      repo: 'https://github.com/litumstudio/portfolio.git',
      path: '/var/www/litumstudio',
      
      'pre-deploy-local': '',
      'post-deploy': 'npm install && pm2 reload ecosystem.config.js --env production',
      'pre-setup': ''
    }
  }
};