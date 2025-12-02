#!/bin/bash

# LitumStudio Portfolio - Gestión y Monitoreo SSL
# Script para gestionar certificados SSL Let's Encrypt

echo "🔒 Gestión SSL para LitumStudio Portfolio"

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
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Configuración
DOMAIN="litumstudio.dev"
WWW_DOMAIN="www.litumstudio.dev"

# Función para mostrar el menú
show_menu() {
    echo
    echo "📋 Opciones disponibles:"
    echo "  1) Verificar estado de certificados"
    echo "  2) Renovar certificados"
    echo "  3) Comprobar configuración SSL"
    echo "  4) Ver logs de renovación"
    echo "  5) Test de conexión HTTPS"
    echo "  6) Información detallada del certificado"
    echo "  7) Backup de certificados"
    echo "  8) Restaurar certificados desde backup"
    echo "  9) Configurar monitoreo automático"
    echo "  0) Salir"
    echo
}

# 1. Verificar estado de certificados
check_certificates() {
    log "Verificando estado de certificados SSL..."
    
    if [[ -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]]; then
        success "Certificado encontrado para $DOMAIN"
        
        # Mostrar fecha de expiración
        EXPIRY=$(openssl x509 -enddate -noout -in "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" | cut -d= -f2)
        EXPIRY_EPOCH=$(date -d "$EXPIRY" +%s)
        CURRENT_EPOCH=$(date +%s)
        DAYS_LEFT=$(( ($EXPIRY_EPOCH - $CURRENT_EPOCH) / 86400 ))
        
        if [[ $DAYS_LEFT -gt 30 ]]; then
            success "Certificado válido por $DAYS_LEFT días más"
        elif [[ $DAYS_LEFT -gt 7 ]]; then
            warning "Certificado expira en $DAYS_LEFT días"
        else
            error "⚠️ Certificado expira en $DAYS_LEFT días - RENOVACIÓN URGENTE"
        fi
        
        echo "  Expira: $EXPIRY"
    else
        error "No se encontró certificado para $DOMAIN"
    fi
    
    # Verificar timer de renovación
    if systemctl is-active --quiet certbot-renewal.timer; then
        success "Timer de renovación automática activo"
    else
        warning "Timer de renovación automática no está activo"
        echo "  Ejecuta: systemctl enable --now certbot-renewal.timer"
    fi
}

# 2. Renovar certificados
renew_certificates() {
    log "Iniciando renovación de certificados..."
    
    # Test de renovación
    log "Ejecutando test de renovación..."
    if certbot renew --dry-run; then
        success "Test de renovación exitoso"
        
        read -p "¿Proceder con la renovación real? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            log "Ejecutando renovación real..."
            certbot renew --deploy-hook "docker-compose exec nginx nginx -s reload"
            
            if [[ $? -eq 0 ]]; then
                success "Certificados renovados exitosamente"
            else
                error "Error en la renovación"
            fi
        fi
    else
        error "El test de renovación falló"
    fi
}

# 3. Comprobar configuración SSL
check_ssl_config() {
    log "Verificando configuración SSL..."
    
    # Test de conexión SSL
    echo "🔍 Probando conexión SSL a $DOMAIN..."
    if curl -sI "https://$DOMAIN" > /dev/null 2>&1; then
        success "Conexión HTTPS exitosa"
    else
        error "Fallo en conexión HTTPS"
    fi
    
    # Verificar Nginx
    log "Verificando configuración Nginx..."
    if nginx -t 2>/dev/null || docker-compose exec nginx nginx -t 2>/dev/null; then
        success "Configuración Nginx válida"
    else
        error "Error en configuración Nginx"
    fi
    
    # SSL Labs test (requiere internet)
    echo
    log "Para un análisis completo SSL, visita:"
    echo "  https://www.ssllabs.com/ssltest/analyze.html?d=$DOMAIN"
}

# 4. Ver logs de renovación
view_logs() {
    log "Mostrando logs de renovación..."
    
    if [[ -f "/var/log/letsencrypt/letsencrypt.log" ]]; then
        echo "📋 Últimas 20 líneas del log de Let's Encrypt:"
        tail -20 /var/log/letsencrypt/letsencrypt.log
    else
        warning "No se encontraron logs de Let's Encrypt"
    fi
    
    echo
    log "Estado del timer de renovación:"
    systemctl status certbot-renewal.timer --no-pager -l
    
    echo
    log "Próxima ejecución del timer:"
    systemctl list-timers certbot-renewal.timer
}

# 5. Test de conexión HTTPS
test_https() {
    log "Ejecutando tests de conexión HTTPS..."
    
    # Test básico de conectividad
    echo "🔍 Test 1: Conectividad básica"
    if curl -sI "https://$DOMAIN" | head -1; then
        success "Conectividad básica OK"
    else
        error "Fallo en conectividad básica"
    fi
    
    # Test de redirección HTTP -> HTTPS
    echo
    echo "🔍 Test 2: Redirección HTTP -> HTTPS"
    HTTP_RESPONSE=$(curl -sI "http://$DOMAIN" | grep -i location)
    if echo "$HTTP_RESPONSE" | grep -q "https://"; then
        success "Redirección HTTP -> HTTPS OK"
        echo "  $HTTP_RESPONSE"
    else
        warning "Problema con redirección HTTP -> HTTPS"
    fi
    
    # Test de HSTS
    echo
    echo "🔍 Test 3: HSTS Header"
    HSTS_HEADER=$(curl -sI "https://$DOMAIN" | grep -i strict-transport-security)
    if [[ -n "$HSTS_HEADER" ]]; then
        success "HSTS configurado correctamente"
        echo "  $HSTS_HEADER"
    else
        warning "HSTS no configurado"
    fi
    
    # Test de protocolo TLS
    echo
    echo "🔍 Test 4: Versión TLS"
    TLS_VERSION=$(openssl s_client -connect "$DOMAIN:443" -brief 2>/dev/null | grep "Protocol version")
    if [[ -n "$TLS_VERSION" ]]; then
        success "TLS conectado"
        echo "  $TLS_VERSION"
    else
        warning "No se pudo determinar la versión TLS"
    fi
}

# 6. Información detallada del certificado
certificate_info() {
    log "Información detallada del certificado..."
    
    if [[ -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]]; then
        echo "📋 Información del certificado:"
        openssl x509 -in "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" -text -noout | grep -A 2 "Subject:"
        openssl x509 -in "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" -text -noout | grep -A 2 "Issuer:"
        openssl x509 -in "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" -text -noout | grep -A 5 "Validity"
        openssl x509 -in "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" -text -noout | grep -A 10 "DNS:"
    else
        error "No se encontró certificado"
    fi
}

# 7. Backup de certificados
backup_certificates() {
    log "Creando backup de certificados SSL..."
    
    BACKUP_DIR="/backups/ssl"
    BACKUP_NAME="ssl_backup_$(date +%Y%m%d_%H%M%S)"
    
    mkdir -p "$BACKUP_DIR"
    
    if [[ -d "/etc/letsencrypt" ]]; then
        tar -czf "$BACKUP_DIR/$BACKUP_NAME.tar.gz" -C /etc letsencrypt
        success "Backup creado: $BACKUP_DIR/$BACKUP_NAME.tar.gz"
        
        # Limpiar backups antiguos (mantener últimos 10)
        find "$BACKUP_DIR" -name "ssl_backup_*.tar.gz" | sort -r | tail -n +11 | xargs rm -f
        
        echo "📦 Backups disponibles:"
        ls -la "$BACKUP_DIR"/ssl_backup_*.tar.gz 2>/dev/null || echo "  Ningún backup anterior"
    else
        error "Directorio de certificados no encontrado"
    fi
}

# 8. Restaurar certificados desde backup
restore_certificates() {
    log "Restaurar certificados desde backup..."
    
    BACKUP_DIR="/backups/ssl"
    
    echo "📦 Backups disponibles:"
    ls -la "$BACKUP_DIR"/ssl_backup_*.tar.gz 2>/dev/null
    
    if [[ $? -ne 0 ]]; then
        error "No se encontraron backups"
        return
    fi
    
    echo
    read -p "Introduce el nombre del archivo de backup: " backup_file
    
    if [[ -f "$BACKUP_DIR/$backup_file" ]]; then
        warning "⚠️ Esto sobrescribirá los certificados actuales"
        read -p "¿Continuar? (y/N): " -n 1 -r
        echo
        
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            tar -xzf "$BACKUP_DIR/$backup_file" -C /etc
            success "Certificados restaurados desde backup"
            log "Reiniciando Nginx..."
            systemctl reload nginx || docker-compose exec nginx nginx -s reload
        fi
    else
        error "Archivo de backup no encontrado"
    fi
}

# 9. Configurar monitoreo automático
setup_monitoring() {
    log "Configurando monitoreo automático de SSL..."
    
    # Script de monitoreo
    cat > /usr/local/bin/ssl-monitor.sh << 'MONITOR_SCRIPT'
#!/bin/bash

DOMAIN="litumstudio.dev"
EMAIL="litumstudio@litum3d.com"
THRESHOLD=7

if [[ -f "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" ]]; then
    EXPIRY=$(openssl x509 -enddate -noout -in "/etc/letsencrypt/live/$DOMAIN/fullchain.pem" | cut -d= -f2)
    EXPIRY_EPOCH=$(date -d "$EXPIRY" +%s)
    CURRENT_EPOCH=$(date +%s)
    DAYS_LEFT=$(( ($EXPIRY_EPOCH - $CURRENT_EPOCH) / 86400 ))
    
    if [[ $DAYS_LEFT -le $THRESHOLD ]]; then
        echo "⚠️ ALERTA SSL: El certificado para $DOMAIN expira en $DAYS_LEFT días" | mail -s "ALERTA SSL - $DOMAIN" $EMAIL
    fi
fi
MONITOR_SCRIPT

    chmod +x /usr/local/bin/ssl-monitor.sh
    
    # Cron job para ejecutar diariamente
    (crontab -l 2>/dev/null; echo "0 9 * * * /usr/local/bin/ssl-monitor.sh") | crontab -
    
    success "Monitoreo automático configurado"
    echo "  Se ejecutará diariamente a las 9:00 AM"
    echo "  Enviará alertas a: litumstudio@litum3d.com cuando queden $THRESHOLD días o menos"
}

# Función principal
main() {
    while true; do
        show_menu
        read -p "Selecciona una opción [0-9]: " choice
        
        case $choice in
            1) check_certificates ;;
            2) renew_certificates ;;
            3) check_ssl_config ;;
            4) view_logs ;;
            5) test_https ;;
            6) certificate_info ;;
            7) backup_certificates ;;
            8) restore_certificates ;;
            9) setup_monitoring ;;
            0) echo "👋 ¡Hasta luego!"; exit 0 ;;
            *) error "Opción inválida" ;;
        esac
        
        echo
        read -p "Presiona Enter para continuar..."
    done
}

# Verificar si se ejecuta como root para ciertas operaciones
check_root() {
    if [[ $EUID -ne 0 ]]; then
        warning "Algunas operaciones requieren permisos de root"
        echo "Ejecuta con: sudo $0"
    fi
}

# Inicio del script
check_root
main