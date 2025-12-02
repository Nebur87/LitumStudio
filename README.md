# LitumStudio Portfolio 🚀

**Web, Apps & Digital Solutions**

Portfolio profesional y backend completo para LitumStudio, especializado en desarrollo web, aplicaciones móviles y soluciones digitales.

## 🎯 Características

- ✨ **Frontend épico** con glassmorphism y animaciones modernas
- 🚀 **Backend Node.js** profesional con Express
- 📧 **Sistema de email** con templates HTML profesionales
- 💬 **Integración WhatsApp** con botón flotante elegante
- 📊 **APIs completas** para gestión de proyectos y estadísticas
- 🔒 **Seguridad avanzada** con rate limiting y validación
- 🐳 **Docker** ready para deployment en VPS
- 📈 **Monitoreo** con logs y métricas de rendimiento

## 🛠 Stack Tecnológico

### Frontend
- HTML5 semántico
- CSS3 con glassmorphism effects
- JavaScript ES6+ vanilla
- Responsive design
- Animaciones CSS

### Backend
- Node.js 18+
- Express.js con middleware profesional
- MySQL con mysql2
- JWT Authentication
- Nodemailer para emails
- Winston para logging

### DevOps
- Docker & Docker Compose
- Nginx como reverse proxy
- PM2 para process management
- Redis para caché

## 🚀 Deployment Rápido

### Opción 1: Docker (Recomendado)

1. **Clona el repositorio**
   ```bash
   git clone https://github.com/litumstudio/portfolio.git
   cd portfolio
   ```

2. **Configura variables de entorno**
   ```bash
   cp .env.example .env
   # Edita .env con tus configuraciones
   ```

3. **Deploy con un click**
   ```bash
   # Linux/Mac
   bash deploy.sh
   
   # Windows
   deploy.bat
   ```

### Opción 2: Manual

1. **Instalar dependencias**
   ```bash
   npm install
   ```

2. **Configurar MySQL**
   ```bash
   # Asegúrate de que MySQL esté corriendo y crea la base de datos
   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS litumstudio;"
   ```

3. **Ejecutar en desarrollo**
   ```bash
   npm run dev
   ```

4. **Ejecutar en producción**
   ```bash
   npm run prod
   ```

## 📝 Configuración

### Variables de Entorno Esenciales

```env
# Servidor
NODE_ENV=production
PORT=3000

# Base de datos MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=litumstudiowebapp
DB_PASS=tu_password_mysql
DB_NAME=litumstudio

# Email (SMTP)
MAIL_HOST=smtp.litum3d.com
MAIL_PORT=587
MAIL_USER=litumstudio@litum3d.com
MAIL_PASS=tu_app_password
MAIL_FROM="LitumStudio <litumstudio@litum3d.com>"

### Configuración de SMTP

1. Usa las credenciales de tu proveedor SMTP
2. Si usas Gmail, genera una contraseña de aplicación:
   - Ve a [Cuenta de Google](https://myaccount.google.com/)
   - Seguridad → Verificación en 2 pasos (activar)
   - Contraseñas de aplicaciones → Generar
   - Usa la contraseña generada en `MAIL_PASS`

### Configuración de Gmail

1. Ve a tu [Cuenta de Google](https://myaccount.google.com/)
2. Seguridad → Verificación en 2 pasos (activar)
3. Contraseñas de aplicaciones → Generar
4. Usa la contraseña generada en `EMAIL_PASS`

## 🐳 Docker Deployment

El proyecto incluye configuración completa de Docker:

- **Dockerfile** optimizado para producción
- **docker-compose.yml** con servicios completos
- **nginx.conf** con SSL y rate limiting
- **ecosystem.config.js** para PM2

### Servicios Incluidos

- **App**: Aplicación Node.js en cluster
- **Redis**: Caché y sesiones
- **Nginx**: Reverse proxy con SSL

> **Nota**: MySQL debe configurarse por separado (ver `DATABASE-SETUP.md`)

## 📊 APIs Disponibles

### 🔗 Endpoints

| Endpoint | Método | Descripción |
|----------|---------|-------------|
| `/api/health` | GET | Estado del servidor |
| `/api/contact` | POST | Envío de formulario contacto |
| `/api/projects` | GET | Lista de proyectos |
| `/api/projects/destacados` | GET | Proyectos destacados |
| `/api/stats/general` | GET | Estadísticas generales |
| `/api/admin/dashboard` | GET | Dashboard administrativo |

### 📋 Ejemplo de Uso

```javascript
// Enviar mensaje de contacto
fetch('/api/contact', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Juan Pérez',
    email: 'juan@ejemplo.com',
    message: 'Hola, me interesa trabajar con ustedes',
    phone: '+34123456789',
    service: 'desarrollo-web'
  })
})
```

## 🔧 Scripts NPM

```bash
# Desarrollo
npm run dev          # Servidor con nodemon
npm run seed         # Poblar base de datos

# Producción
npm run start        # Servidor producción
npm run prod         # PM2 cluster mode

# Testing
npm test             # Ejecutar tests
npm run test:watch   # Tests en modo watch

# Utilidades
npm run clean        # Limpiar dependencias
```

## 🔒 Seguridad

### Medidas Implementadas

- ✅ **Helmet** para headers de seguridad
- ✅ **CORS** configurado para dominios específicos
- ✅ **Rate Limiting** por IP y endpoint
- ✅ **Validación** de inputs con express-validator
- ✅ **Sanitización** de HTML peligroso
- ✅ **JWT** para autenticación admin
- ✅ **HTTPS** enforcing en producción

### Rate Limits

- API general: 100 requests/15min
- Contacto: 3 requests/15min
- Admin: 50 requests/15min

## 📈 Monitoreo

### Logs

Los logs se almacenan en `/logs/`:
- `combined.log` - Todo el tráfico
- `error.log` - Solo errores
- `access.log` - Nginx access logs

### Métricas

Accede a `/api/stats/general` para:
- Mensajes de contacto por día/mes
- Tecnologías más consultadas
- Rendimiento del servidor
- Análisis de mercado

## 🌐 Configuración VPS

### Requisitos Mínimos

- **RAM**: 2GB mínimo, 4GB recomendado
- **CPU**: 1 vCPU mínimo, 2 vCPU recomendado
- **Storage**: 20GB SSD
- **OS**: Ubuntu 20.04+ / CentOS 8+

### Configuración de Dominio

1. **DNS Records**
   ```
   A    @              YOUR_VPS_IP
   A    www            YOUR_VPS_IP
   ```

2. **SSL Certificate**
   ```bash
   # Con Let's Encrypt
   sudo certbot --nginx -d litumstudio.dev -d www.litumstudio.dev
   ```

## 🚨 Troubleshooting

### Problemas Comunes

**Error de conexión MySQL**
```bash
# Verificar estado
sudo systemctl status mysql
# Iniciar servicio
sudo systemctl start mysql
# Ver DATABASE-SETUP.md para más info
```

**Error de permisos Docker**
```bash
# Añadir usuario al grupo docker
sudo usermod -aG docker $USER
# Reiniciar sesión
```

**Puerto 3000 ocupado**
```bash
# Encontrar proceso
lsof -ti:3000
# Matar proceso
kill -9 $(lsof -ti:3000)
```

### Logs de Debug

```bash
# Docker logs
docker-compose logs -f litumstudio-app

# PM2 logs
pm2 logs litumstudio

# Nginx logs
sudo tail -f /var/log/nginx/error.log
```

## 📞 Soporte

**LitumStudio - Web, Apps & Digital Solutions**

- 📧 Email: [litumstudio@litum3d.com](mailto:litumstudio@litum3d.com)
- 💬 WhatsApp: [+41772186229](https://wa.me/41772186229)
- 🌐 Website: [litumstudio.dev](https://litumstudio.dev)

---

## 📄 Licencia

MIT License - Ver [LICENSE](LICENSE) para más detalles.

**Desarrollado con ❤️ por LitumStudio Team**