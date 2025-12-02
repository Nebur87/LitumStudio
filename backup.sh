#!/bin/bash

# LitumStudio Portfolio - Script de Backup
# Crear backup completo de la aplicación y base de datos

echo "🔄 Iniciando backup de LitumStudio Portfolio..."

# Configuración
BACKUP_DIR="/backups/litumstudio"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="litumstudio_backup_$DATE"
BACKUP_PATH="$BACKUP_DIR/$BACKUP_NAME"

# Crear directorio de backup
mkdir -p $BACKUP_PATH

# 1. Backup de MySQL
echo "📦 Creando backup de MySQL..."
docker exec litumstudio-mysql mysqldump -u ${DB_USER:-litumstudiowebapp} -p${DB_PASS:-litumwebappstudio} ${DB_NAME:-litumstudio} > $BACKUP_PATH/mysql_dump.sql

# 2. Backup de archivos de aplicación
echo "📁 Copiando archivos de aplicación..."
rsync -av --exclude='node_modules' --exclude='.git' --exclude='logs' ./ $BACKUP_PATH/app/

# 3. Backup de logs
echo "📋 Copiando logs..."
cp -r logs $BACKUP_PATH/

# 4. Backup de uploads (si existe)
if [ -d "uploads" ]; then
    echo "🖼️ Copiando uploads..."
    cp -r uploads $BACKUP_PATH/
fi

# 5. Crear archivo de información
echo "📊 Creando información del backup..."
cat > $BACKUP_PATH/backup_info.txt << EOF
LitumStudio Portfolio Backup
============================
Fecha: $(date)
Versión: $(node -p "require('./package.json').version")
Commit: $(git rev-parse HEAD 2>/dev/null || echo "No disponible")
Environment: $NODE_ENV

Contenido:
- MySQL dump (base de datos litumstudio)
- Código fuente de la aplicación
- Logs del sistema
- Archivos uploaded (si existen)

Restaurar:
1. Restaurar MySQL: mysql -u litumstudiowebapp -p litumstudio < mysql_dump.sql
2. Copiar archivos de app/
3. npm install
4. Configurar .env
5. npm start
EOF

# 6. Comprimir backup
echo "🗜️ Comprimiendo backup..."
cd $BACKUP_DIR
tar -czf "${BACKUP_NAME}.tar.gz" $BACKUP_NAME
rm -rf $BACKUP_NAME

# 7. Limpiar backups antiguos (mantener últimos 7 días)
echo "🧹 Limpiando backups antiguos..."
find $BACKUP_DIR -name "litumstudio_backup_*.tar.gz" -mtime +7 -delete

echo "✅ Backup completado: ${BACKUP_DIR}/${BACKUP_NAME}.tar.gz"
echo "📏 Tamaño: $(du -h ${BACKUP_DIR}/${BACKUP_NAME}.tar.gz | cut -f1)"