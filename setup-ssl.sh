#!/bin/bash

# LitumStudio Portfolio - Configuración SSL Automática con Let's Encrypt
# Script para obtener certificados SSL gratuitos y configurar renovación automática

echo "🔒 Configurando SSL automático para LitumStudio Portfolio..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Función para logging
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Verificar que se ejecuta como root
if [[ $EUID -ne 0 ]]; then
   error "Este script debe ejecutarse como root (sudo)"
fi

# Configuración
DOMAIN="litumstudio.dev"
WWW_DOMAIN="www.litumstudio.dev"
EMAIL="litumstudio@litum3d.com"
WEBROOT="/var/www/certbot"

# Solicitar confirmación de dominio
echo "🌐 Configurando SSL para:"
echo "  - $DOMAIN"
echo "  - $WWW_DOMAIN"
echo
read -p "¿Son correctos estos dominios? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Por favor, edita los dominios en este script y vuelve a ejecutar."
    exit 1
fi

# Verificar que los dominios apuntan al servidor
log "Verificando DNS..."
EXTERNAL_IP=$(curl -s https://ipinfo.io/ip)
DOMAIN_IP=$(dig +short $DOMAIN)
WWW_IP=$(dig +short $WWW_DOMAIN)

echo "  - IP del servidor: $EXTERNAL_IP"
echo "  - IP de $DOMAIN: $DOMAIN_IP"
echo "  - IP de $WWW_DOMAIN: $WWW_IP"

if [[ "$DOMAIN_IP" != "$EXTERNAL_IP" ]] || [[ "$WWW_IP" != "$EXTERNAL_IP" ]]; then
    warning "Los dominios no apuntan a este servidor. Configura los DNS antes de continuar."
    read -p "¿Quieres continuar de todos modos? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Instalar Certbot si no está instalado
log "Verificando instalación de Certbot..."
if ! command -v certbot &> /dev/null; then
    log "Instalando Certbot..."
    
    # Detectar sistema operativo
    if [[ -f /etc/debian_version ]]; then
        apt update
        apt install -y certbot python3-certbot-nginx
    elif [[ -f /etc/redhat-release ]]; then
        yum install -y epel-release
        yum install -y certbot python3-certbot-nginx
    else
        error "Sistema operativo no soportado. Instala Certbot manualmente."
    fi
else
    success "Certbot ya está instalado"
fi

# Crear directorio webroot
log "Creando directorio webroot..."
mkdir -p $WEBROOT
chown -R www-data:www-data $WEBROOT 2>/dev/null || chown -R nginx:nginx $WEBROOT 2>/dev/null

# Detener Nginx temporalmente para la verificación inicial
log "Deteniendo Nginx temporalmente..."
systemctl stop nginx 2>/dev/null || docker-compose stop nginx 2>/dev/null || true

# Obtener certificados SSL
log "Obteniendo certificados SSL para $DOMAIN y $WWW_DOMAIN..."
certbot certonly \
    --standalone \
    --email $EMAIL \
    --agree-tos \
    --no-eff-email \
    --domains $DOMAIN,$WWW_DOMAIN \
    --non-interactive

if [[ $? -eq 0 ]]; then
    success "Certificados SSL obtenidos correctamente"
else
    error "Error al obtener certificados SSL"
fi

# Crear configuración de renovación automática
log "Configurando renovación automática..."
cat > /etc/systemd/system/certbot-renewal.service << EOF
[Unit]
Description=Certbot Renewal
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/bin/certbot renew --quiet --deploy-hook "systemctl reload nginx || docker-compose exec nginx nginx -s reload"
EOF

cat > /etc/systemd/system/certbot-renewal.timer << EOF
[Unit]
Description=Run certbot renewal twice daily
Requires=certbot-renewal.service

[Timer]
OnCalendar=*-*-* 00,12:00:00
RandomizedDelaySec=3600
Persistent=true

[Install]
WantedBy=timers.target
EOF

# Habilitar y iniciar el timer
systemctl daemon-reload
systemctl enable certbot-renewal.timer
systemctl start certbot-renewal.timer

# Crear configuración Nginx con SSL
log "Creando configuración Nginx con SSL..."
cat > nginx-ssl.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Configuración de logging
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                   '$status $body_bytes_sent "$http_referer" '
                   '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;
    error_log /var/log/nginx/error.log warn;

    # Configuración de seguridad
    server_tokens off;
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Referrer-Policy "strict-origin-when-cross-origin";

    # Configuración de compresión
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/javascript
        application/xml+rss
        application/json;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=contact:10m rate=1r/s;

    # Upstream para el backend
    upstream litumstudio_backend {
        server litumstudio-app:3000;
        keepalive 32;
    }

    # Redirect HTTP to HTTPS
    server {
        listen 80;
        server_name litumstudio.dev www.litumstudio.dev;
        
        # Let's Encrypt challenge
        location /.well-known/acme-challenge/ {
            root /var/www/certbot;
        }
        
        # Redirect everything else to HTTPS
        location / {
            return 301 https://$server_name$request_uri;
        }
    }

    # HTTPS Server
    server {
        listen 443 ssl http2;
        server_name litumstudio.dev www.litumstudio.dev;

        # SSL Configuration con Let's Encrypt
        ssl_certificate /etc/letsencrypt/live/litumstudio.dev/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/litumstudio.dev/privkey.pem;
        ssl_trusted_certificate /etc/letsencrypt/live/litumstudio.dev/chain.pem;
        
        # SSL Settings modernas y seguras
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-SHA384;
        ssl_prefer_server_ciphers off;
        ssl_session_cache shared:SSL:10m;
        ssl_session_timeout 10m;
        ssl_session_tickets off;
        
        # OCSP Stapling
        ssl_stapling on;
        ssl_stapling_verify on;
        resolver 8.8.8.8 8.8.4.4 valid=300s;
        resolver_timeout 5s;

        # HSTS (31536000 seconds = 1 year)
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

        # Archivos estáticos
        location ~* \.(css|js|jpg|jpeg|png|gif|ico|svg|woff|woff2|ttf|eot)$ {
            root /var/www/static;
            expires 1y;
            add_header Cache-Control "public, immutable";
            add_header X-Content-Type-Options nosniff;
            access_log off;
        }

        # API endpoints con rate limiting
        location /api/contact {
            limit_req zone=contact burst=3 nodelay;
            proxy_pass http://litumstudio_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://litumstudio_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        # Resto del sitio
        location / {
            proxy_pass http://litumstudio_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        # Bloquear acceso a archivos sensibles
        location ~ /\. {
            deny all;
            access_log off;
            log_not_found off;
        }

        location ~ \.(htaccess|htpasswd|ini|log|sh|sql|conf)$ {
            deny all;
            access_log off;
            log_not_found off;
        }
    }
}
EOF

# Reemplazar configuración Nginx existente
if [[ -f nginx.conf ]]; then
    cp nginx.conf nginx.conf.backup
    cp nginx-ssl.conf nginx.conf
    success "Configuración Nginx actualizada con SSL"
fi

# Actualizar docker-compose.yml para incluir certificados
log "Actualizando docker-compose.yml..."
cat > docker-compose-ssl.yml << 'EOF'
version: '3.8'

services:
  litumstudio-app:
    build: .
    container_name: litumstudio-portfolio
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - DB_HOST=${DB_HOST}
      - DB_PORT=${DB_PORT}
      - DB_USER=${DB_USER}
      - DB_PASS=${DB_PASS}
      - DB_NAME=${DB_NAME}
      - JWT_SECRET=${JWT_SECRET}
      - EMAIL_USER=${EMAIL_USER}
      - EMAIL_PASS=${EMAIL_PASS}
      - EMAIL_HOST=${EMAIL_HOST}
      - EMAIL_PORT=${EMAIL_PORT}
    volumes:
      - ./logs:/app/logs
      - ./uploads:/app/uploads
    depends_on:
      # - mongodb  # Obsoleto: migrado a MySQL
      - redis
    networks:
      - litumstudio-network

  # mongodb:  # Obsoleto: migrado a MySQL
    image: mongo:6.0
    container_name: litumstudio-mongo
    restart: unless-stopped
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_ROOT_USERNAME=${MONGO_ROOT_USER}
      - MONGO_INITDB_ROOT_PASSWORD=${MONGO_ROOT_PASS}
      - MONGO_INITDB_DATABASE=litumstudio
    volumes:
      # - mongodb_data:/data/db
      # - ./mongo-init.js:/docker-entrypoint-initdb.d/mongo-init.js:ro
    networks:
      - litumstudio-network

  redis:
    image: redis:7-alpine
    container_name: litumstudio-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - litumstudio-network

  nginx:
    image: nginx:alpine
    container_name: litumstudio-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - /var/www/certbot:/var/www/certbot:ro
      - ./static:/var/www/static:ro
    depends_on:
      - litumstudio-app
    networks:
      - litumstudio-network

  # Servicio Certbot para renovaciones automáticas
  certbot:
    image: certbot/certbot
    container_name: litumstudio-certbot
    volumes:
      - /etc/letsencrypt:/etc/letsencrypt
      - /var/www/certbot:/var/www/certbot
    entrypoint: "/bin/sh -c 'trap exit TERM; while :; do certbot renew; sleep 12h & wait $${!}; done;'"

volumes:
  # mongodb_data:
    driver: local
  redis_data:
    driver: local

networks:
  litumstudio-network:
    driver: bridge
EOF

if [[ -f docker-compose.yml ]]; then
    cp docker-compose.yml docker-compose-original.yml
    cp docker-compose-ssl.yml docker-compose.yml
    success "docker-compose.yml actualizado con SSL"
fi

# Reiniciar servicios
log "Reiniciando servicios con SSL..."
docker-compose down
docker-compose up -d

# Verificar SSL
sleep 10
log "Verificando certificados SSL..."
if curl -sI https://$DOMAIN | grep -q "200 OK"; then
    success "✅ SSL configurado correctamente para $DOMAIN"
else
    warning "⚠️ Puede haber problemas con la configuración SSL"
fi

# Información final
echo
success "🎉 Configuración SSL automática completada!"
echo
log "Certificados SSL instalados para:"
echo "  - $DOMAIN"
echo "  - $WWW_DOMAIN"
echo
log "Renovación automática configurada:"
echo "  - Se ejecuta 2 veces al día"
echo "  - Los certificados se renuevan automáticamente 30 días antes del vencimiento"
echo
log "Para verificar el estado del timer:"
echo "  systemctl status certbot-renewal.timer"
echo
log "Para forzar una renovación manual:"
echo "  certbot renew --dry-run"
echo
log "Tu sitio ahora es accesible en:"
echo "  - https://$DOMAIN"
echo "  - https://$WWW_DOMAIN"
echo
success "🔒 LitumStudio Portfolio ahora tiene SSL automático!"
EOF