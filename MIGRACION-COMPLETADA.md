# ✅ Migración Completada: MongoDB → MySQL

**Proyecto**: LitumStudio Portfolio  
**Fecha**: Diciembre 2025  
**Estado**: ✅ Migración completada y unificación de servicios

---

## 📋 Cambios Realizados

### 1. Base de Datos
- ❌ **Eliminado**: MongoDB + Mongoose
- ✅ **Añadido**: MySQL 8.0+ con mysql2/promise
- ✅ Tablas auto-creadas: `contacts`, `projects`
- ✅ Columnas JSON para datos complejos (tecnologías, imágenes, etc.)

### 2. Configuración
- ❌ **Eliminado**: `MONGODB_URI`
- ✅ **Añadido**: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`
- ✅ **Unificado**: Email con `MAIL_*` variables (SMTP genérico)

### 3. Código Backend
- ✅ `config/db.js`: Pool MySQL con auto-schema
- ✅ `server.js`: Inicialización MySQL (sin MongoDB)
- ✅ `routes/contact.js`: SQL INSERT + stats
- ✅ `routes/projects.js`: Queries SQL con filtros y JSON parsing
- ✅ `routes/stats.js`: Agregaciones SQL
- ✅ `routes/admin.js`: CRUD + export CSV desde MySQL
- ✅ `utils/dataSeeder.js`: Inserta datos de ejemplo en MySQL
- ✅ `services/mailer.js`: Transporte unificado
- ✅ `services/emailService.js`: Templates HTML (delegado a mailer)

### 4. Archivos Obsoletos
- ✅ `config/database.js`: Stub que lanza error
- ✅ `models/Contact.js`: Exporta `{}`
- ✅ `models/Project.js`: Exporta `{}`
- ✅ `healthcheck.js`: Eliminado require de mongoose

### 5. Documentación
- ✅ `README.md`: Actualizado stack a MySQL
- ✅ `DATABASE-SETUP.md`: Guía MySQL (reemplaza MongoDB)
- ✅ `docker-compose.yml`: Eliminado contenedor MongoDB
- ✅ Archivados: Guías VPS antiguas (`_archive_*.md`)

---

## 🚀 Cómo Usar el Proyecto

### 1. Instalar Dependencias

```powershell
npm install
```

### 2. Configurar MySQL

```sql
CREATE DATABASE IF NOT EXISTS litumstudio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'litumstudiowebapp'@'localhost' IDENTIFIED BY 'litumwebappstudio';
GRANT ALL PRIVILEGES ON litumstudio.* TO 'litumstudiowebapp'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Configurar Variables de Entorno

Edita `.env` y añade tu `MAIL_PASS` real:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=litumstudiowebapp
DB_PASS=litumwebappstudio
DB_NAME=litumstudio

MAIL_HOST=smtp.litum3d.com
MAIL_PORT=587
MAIL_USER=litumstudio@litum3d.com
MAIL_PASS=tu_password_real_aqui    # ← Cambiar esto
MAIL_FROM="LitumStudio <litumstudio@litum3d.com>"
```

### 4. Poblar Base de Datos

```powershell
node .\utils\seed.js --clean
```

### 5. Iniciar Servidor

```powershell
# Desarrollo
$env:NODE_ENV='development'
npm run dev

# Producción (PM2)
npm run prod
```

### 6. Probar Endpoints

```powershell
# Salud del servidor
curl http://localhost:3000/api/health

# Proyectos
curl http://localhost:3000/api/projects

# Estadísticas
curl http://localhost:3000/api/stats/general
```

---

## 📧 Email Testing

Para probar el envío de emails (admin endpoint):

```powershell
$headers = @{ Authorization = "Basic " + [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("admin:litumstudio123")) }
Invoke-RestMethod -Uri http://localhost:3000/api/admin/email/test -Method Post -Headers $headers -Body (@{email='test@example.com'} | ConvertTo-Json) -ContentType 'application/json'
```

---

## ✅ Verificación de Migración

- [x] MySQL pool inicializa correctamente
- [x] Tablas se crean automáticamente
- [x] Rutas de contacto usan MySQL
- [x] Rutas de proyectos usan MySQL
- [x] Rutas de stats usan MySQL
- [x] Admin endpoints usan MySQL
- [x] Seeder funciona con MySQL
- [x] Email unificado con mailer.js
- [x] Sin referencias a mongoose en código activo
- [x] Docker-compose actualizado
- [x] Documentación actualizada

---

## 🔧 Troubleshooting

### Error: "DB pool not initialized"
→ Verifica que MySQL esté corriendo y las credenciales en `.env` sean correctas.

### Error: "Access denied for user"
→ Recrea el usuario MySQL con los permisos adecuados (ver `DATABASE-SETUP.md`).

### Email no se envía
→ Verifica `MAIL_PASS` en `.env` con la contraseña real de tu SMTP.

---

## 📚 Referencias

- `DATABASE-SETUP.md` - Configuración detallada de MySQL
- `README.md` - Documentación general del proyecto
- `.env` - Variables de entorno (asegúrate de configurar `MAIL_PASS`)
- `utils/seed.js` - Script para poblar datos de ejemplo

---

**✨ Proyecto listo para producción con MySQL y email unificado ✨**
