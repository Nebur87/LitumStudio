# Configuración Base de Datos MySQL - LitumStudio

## Variables de Entorno Requeridas

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=litumstudiowebapp
DB_PASS=tu_password_mysql
DB_NAME=litumstudio
```

## Requisitos

- MySQL 8.0+ instalado o acceso a servidor MySQL
- Node.js 18+
- Variables configuradas en `.env`

## Configuración Local

### MySQL Local

```bash
# Windows
net start MySQL80

# Mac
brew services start mysql

# Linux
sudo systemctl start mysql
```

### Crear Base de Datos

```sql
CREATE DATABASE IF NOT EXISTS litumstudio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'litumstudiowebapp'@'localhost' IDENTIFIED BY 'tu_password_seguro';
GRANT ALL PRIVILEGES ON litumstudio.* TO 'litumstudiowebapp'@'localhost';
FLUSH PRIVILEGES;
```

### Verificar Conexión

```bash
mysql -u litumstudiowebapp -p litumstudio
```

## Docker MySQL

```bash
docker run --name litumstudio-mysql \
  -e MYSQL_ROOT_PASSWORD=root_password \
  -e MYSQL_DATABASE=litumstudio \
  -e MYSQL_USER=litumstudiowebapp \
  -e MYSQL_PASSWORD=tu_password \
  -p 3306:3306 \
  -d mysql:8.0
```

## Troubleshooting

### Error: Conexión rechazada

```bash
# Verificar MySQL corriendo
sudo systemctl status mysql

# Verificar puerto
netstat -tuln | grep 3306
```

### Error: Access denied

```sql
DROP USER IF EXISTS 'litumstudiowebapp'@'localhost';
CREATE USER 'litumstudiowebapp'@'localhost' IDENTIFIED BY 'nuevo_password';
GRANT ALL PRIVILEGES ON litumstudio.* TO 'litumstudiowebapp'@'localhost';
FLUSH PRIVILEGES;
```

## Inicialización

Las tablas se crean automáticamente al iniciar el servidor.

Poblar con datos de ejemplo:

```bash
npm run seed
# O limpiar y repoblar:
npm run seed -- --clean
```

---

✅ **MySQL configurado y listo para LitumStudio**
