#!/bin/bash

# LitumStudio Portfolio - Monitoreo y Mantenimiento VPS
# Script para monitorear el estado del sistema y realizar mantenimiento

echo "📊 Monitor y Mantenimiento VPS - LitumStudio Portfolio"

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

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

# Función para mostrar el menú
show_menu() {
    echo
    echo "📋 Opciones de monitoreo y mantenimiento:"
    echo "  1) Estado general del sistema"
    echo "  2) Monitoreo de recursos"
    echo "  3) Estado de servicios Docker"
    echo "  4) Logs del sistema"
    echo "  5) Verificar sitio web"
    echo "  6) Limpiar sistema"
    echo "  7) Backup completo"
    echo "  8) Actualizar sistema"
    echo "  9) Estadísticas de uso"
    echo "  10) Configurar alertas"
    echo "  11) Reiniciar servicios"
    echo "  12) Diagnóstico completo"
    echo "  0) Salir"
    echo
}

# 1. Estado general del sistema
system_status() {
    log "Estado general del sistema..."
    echo
    
    echo "🖥️ INFORMACIÓN DEL SERVIDOR"
    echo "==========================="
    echo "Hostname: $(hostname)"
    echo "OS: $(lsb_release -d 2>/dev/null | cut -f2 || uname -o)"
    echo "Kernel: $(uname -r)"
    echo "Uptime: $(uptime -p)"
    echo "Load Average: $(uptime | awk -F'load average:' '{print $2}')"
    echo "Usuarios conectados: $(who | wc -l)"
    echo
    
    echo "🌐 RED"
    echo "======"
    echo "IP Externa: $(curl -s --max-time 5 https://ipinfo.io/ip 2>/dev/null || echo 'No disponible')"
    echo "IP Interna: $(hostname -I | awk '{print $1}')"
    echo
    
    echo "💾 RECURSOS"
    echo "==========="
    
    # CPU
    echo "CPU:"
    lscpu | grep "Model name" | cut -d: -f2 | sed 's/^[ \t]*/  /'
    echo "  Cores: $(nproc)"
    echo "  Uso actual: $(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1)%"
    
    # RAM
    echo "RAM:"
    free -h | grep Mem | awk '{print "  Total: "$2", Usado: "$3" ("$5"), Libre: "$4}'
    
    # Disco
    echo "Disco:"
    df -h / | tail -1 | awk '{print "  Total: "$2", Usado: "$3", Libre: "$4", Uso: "$5}'
    
    # Swap
    SWAP_INFO=$(free -h | grep Swap)
    if echo "$SWAP_INFO" | grep -q "0B.*0B"; then
        echo "Swap: No configurado"
    else
        echo "$SWAP_INFO" | awk '{print "Swap: Total: "$2", Usado: "$3", Libre: "$4}'
    fi
}

# 2. Monitoreo de recursos en tiempo real
resource_monitoring() {
    log "Iniciando monitoreo de recursos en tiempo real..."
    echo "Presiona 'q' para salir"
    echo
    
    if command -v htop &> /dev/null; then
        htop
    else
        top
    fi
}

# 3. Estado de servicios Docker
docker_status() {
    log "Estado de servicios Docker..."
    echo
    
    if command -v docker &> /dev/null; then
        echo "🐳 DOCKER"
        echo "========="
        echo "Versión: $(docker --version)"
        echo "Estado del daemon: $(systemctl is-active docker)"
        echo
        
        echo "📦 CONTAINERS"
        echo "============="
        if docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | grep -q "NAMES"; then
            docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
        else
            warning "No hay containers ejecutándose"
        fi
        echo
        
        echo "🔍 RECURSOS DOCKER"
        echo "=================="
        docker system df
        echo
        
        echo "📊 ESTADÍSTICAS EN VIVO"
        echo "======================="
        echo "Presiona Ctrl+C para salir..."
        docker stats --no-stream
        
    else
        error "Docker no está instalado"
    fi
}

# 4. Logs del sistema
system_logs() {
    log "Logs del sistema..."
    echo
    
    echo "📋 Selecciona qué logs revisar:"
    echo "  1) Logs del sistema (journalctl)"
    echo "  2) Logs Docker Compose"
    echo "  3) Logs de aplicación"
    echo "  4) Logs de Nginx"
    echo "  5) Logs de SSH"
    echo "  6) Todos los logs recientes"
    
    read -p "Selección [1-6]: " log_choice
    
    case $log_choice in
        1)
            echo "Últimos logs del sistema:"
            journalctl -n 50 --no-pager
            ;;
        2)
            if [[ -f "docker-compose.yml" ]]; then
                echo "Logs de Docker Compose (últimas 50 líneas):"
                docker-compose logs --tail=50
            else
                error "No se encontró docker-compose.yml en el directorio actual"
            fi
            ;;
        3)
            if [[ -d "logs" ]]; then
                echo "Logs de la aplicación:"
                find logs/ -name "*.log" -exec tail -20 {} +
            else
                warning "Directorio logs/ no encontrado"
            fi
            ;;
        4)
            if [[ -f "/var/log/nginx/access.log" ]]; then
                echo "Últimos accesos Nginx:"
                tail -20 /var/log/nginx/access.log
                echo
                echo "Errores Nginx:"
                tail -20 /var/log/nginx/error.log
            else
                warning "Logs de Nginx no encontrados"
            fi
            ;;
        5)
            echo "Últimos accesos SSH:"
            journalctl -u ssh -n 20 --no-pager
            ;;
        6)
            echo "=== LOGS DEL SISTEMA ==="
            journalctl -n 20 --no-pager
            echo
            echo "=== LOGS DOCKER ==="
            docker-compose logs --tail=10 2>/dev/null || echo "Docker Compose no disponible"
            echo
            echo "=== LOGS APLICACIÓN ==="
            find logs/ -name "*.log" -exec tail -10 {} + 2>/dev/null || echo "Logs de aplicación no encontrados"
            ;;
        *)
            error "Opción inválida"
            ;;
    esac
}

# 5. Verificar sitio web
check_website() {
    log "Verificando sitio web..."
    
    DOMAIN="litumstudio.dev"
    
    echo "🌐 VERIFICACIÓN WEB"
    echo "=================="
    
    # Test HTTP
    echo "Test HTTP (redirección):"
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "http://$DOMAIN")
    if [[ "$HTTP_STATUS" == "301" ]] || [[ "$HTTP_STATUS" == "302" ]]; then
        success "HTTP redirige correctamente ($HTTP_STATUS)"
    else
        warning "HTTP no redirige como esperado ($HTTP_STATUS)"
    fi
    
    # Test HTTPS
    echo "Test HTTPS:"
    HTTPS_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "https://$DOMAIN")
    if [[ "$HTTPS_STATUS" == "200" ]]; then
        success "HTTPS funciona correctamente ($HTTPS_STATUS)"
    else
        error "HTTPS no responde correctamente ($HTTPS_STATUS)"
    fi
    
    # Test API Health
    echo "Test API Health:"
    API_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 10 "https://$DOMAIN/api/health")
    if [[ "$API_STATUS" == "200" ]]; then
        success "API Health OK ($API_STATUS)"
    else
        error "API Health falla ($API_STATUS)"
    fi
    
    # Test SSL
    echo "Test SSL:"
    SSL_EXPIRY=$(openssl s_client -connect "$DOMAIN:443" -servername "$DOMAIN" 2>/dev/null | openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
    if [[ -n "$SSL_EXPIRY" ]]; then
        EXPIRY_EPOCH=$(date -d "$SSL_EXPIRY" +%s)
        CURRENT_EPOCH=$(date +%s)
        DAYS_LEFT=$(( ($EXPIRY_EPOCH - $CURRENT_EPOCH) / 86400 ))
        
        if [[ $DAYS_LEFT -gt 30 ]]; then
            success "SSL válido por $DAYS_LEFT días más"
        elif [[ $DAYS_LEFT -gt 7 ]]; then
            warning "SSL expira en $DAYS_LEFT días"
        else
            error "SSL expira en $DAYS_LEFT días - RENOVAR URGENTE"
        fi
    else
        error "No se pudo verificar SSL"
    fi
    
    # Test de velocidad básico
    echo "Test de velocidad:"
    RESPONSE_TIME=$(curl -o /dev/null -s -w "%{time_total}" --max-time 10 "https://$DOMAIN")
    if (( $(echo "$RESPONSE_TIME < 2.0" | bc -l) )); then
        success "Tiempo de respuesta: ${RESPONSE_TIME}s (Excelente)"
    elif (( $(echo "$RESPONSE_TIME < 5.0" | bc -l) )); then
        warning "Tiempo de respuesta: ${RESPONSE_TIME}s (Aceptable)"
    else
        error "Tiempo de respuesta: ${RESPONSE_TIME}s (Lento)"
    fi
}

# 6. Limpiar sistema
clean_system() {
    log "Limpiando sistema..."
    
    echo "🧹 LIMPIEZA DEL SISTEMA"
    echo "======================"
    
    # Limpiar Docker
    if command -v docker &> /dev/null; then
        echo "Limpiando Docker..."
        docker system prune -f
        docker volume prune -f
        success "Docker limpiado"
    fi
    
    # Limpiar logs antiguos
    echo "Limpiando logs antiguos..."
    journalctl --vacuum-time=7d
    
    # Limpiar cache de paquetes
    if command -v apt &> /dev/null; then
        apt autoremove -y
        apt autoclean
    elif command -v yum &> /dev/null; then
        yum autoremove -y
        yum clean all
    fi
    
    # Limpiar archivos temporales
    echo "Limpiando archivos temporales..."
    find /tmp -type f -mtime +7 -delete 2>/dev/null
    
    success "Sistema limpiado"
    
    # Mostrar espacio liberado
    echo
    df -h /
}

# 7. Backup completo
full_backup() {
    log "Iniciando backup completo..."
    
    if [[ -f "backup.sh" ]]; then
        ./backup.sh
    else
        error "Script backup.sh no encontrado"
        echo "Ejecutando backup básico..."
        
        BACKUP_DIR="/backups/litumstudio/manual_$(date +%Y%m%d_%H%M%S)"
        mkdir -p "$BACKUP_DIR"
        
        # Backup de configuración
        cp -r . "$BACKUP_DIR/app/" 2>/dev/null
        
        # Backup de base de datos si existe
        if docker ps | grep -q mongo; then
            docker exec $(docker ps | grep mongo | awk '{print $1}') mongodump --out /tmp/backup
            # MongoDB backup obsoleto
            # docker cp $(docker ps | grep mongo | awk '{print $1}'):/tmp/backup "$BACKUP_DIR/mongodb/"
        fi
        
        success "Backup manual creado en: $BACKUP_DIR"
    fi
}

# 8. Actualizar sistema
update_system() {
    log "Actualizando sistema..."
    
    echo "⚠️ Esto actualizará el sistema operativo y reiniciará servicios"
    read -p "¿Continuar? (y/N): " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        # Backup antes de actualizar
        log "Creando backup antes de actualizar..."
        full_backup
        
        # Actualizar sistema
        if command -v apt &> /dev/null; then
            apt update && apt upgrade -y
        elif command -v yum &> /dev/null; then
            yum update -y
        elif command -v dnf &> /dev/null; then
            dnf update -y
        fi
        
        # Reiniciar servicios Docker
        if [[ -f "docker-compose.yml" ]]; then
            docker-compose down
            docker-compose pull
            docker-compose up -d
        fi
        
        success "Sistema actualizado"
        warning "Considera reiniciar el servidor: sudo reboot"
    fi
}

# 9. Estadísticas de uso
usage_stats() {
    log "Estadísticas de uso..."
    echo
    
    echo "📈 ESTADÍSTICAS DE USO"
    echo "====================="
    
    # Uptime
    echo "Tiempo en línea: $(uptime -p)"
    
    # Usuarios únicos últimas 24h
    echo "Logins únicos (24h): $(last -s -24hours | awk '{print $1}' | sort -u | wc -l)"
    
    # Espacio en disco usado
    echo "Uso de disco:"
    df -h | grep -E "^/dev/" | awk '{print "  "$1": "$5" usado de "$2}'
    
    # Top procesos por CPU
    echo "Top procesos por CPU:"
    ps aux --sort=-%cpu | head -6 | tail -5 | awk '{print "  "$11" - "$3"%"}'
    
    # Top procesos por RAM
    echo "Top procesos por RAM:"
    ps aux --sort=-%mem | head -6 | tail -5 | awk '{print "  "$11" - "$4"%"}'
    
    # Conexiones de red
    if command -v netstat &> /dev/null; then
        echo "Conexiones activas: $(netstat -an | grep ESTABLISHED | wc -l)"
    fi
    
    # Logs de acceso web si existen
    if [[ -f "/var/log/nginx/access.log" ]]; then
        echo "Hits web (últimas 24h): $(grep "$(date '+%d/%b/%Y')" /var/log/nginx/access.log | wc -l)"
    fi
}

# 10. Configurar alertas
setup_alerts() {
    log "Configurando sistema de alertas..."
    
    EMAIL="litumstudio@litum3d.com"
    
    echo "📧 CONFIGURACIÓN DE ALERTAS"
    echo "=========================="
    echo "Email de notificaciones: $EMAIL"
    echo
    
    # Script de monitoreo de recursos
    cat > /usr/local/bin/litumstudio-monitor.sh << 'EOF'
#!/bin/bash

EMAIL="litumstudio@litum3d.com"
HOSTNAME=$(hostname)
DATE=$(date)

# Verificar uso de CPU
CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1 | cut -d',' -f1)
if (( $(echo "$CPU_USAGE > 80" | bc -l) )); then
    echo "ALERTA: Alto uso de CPU ($CPU_USAGE%) en $HOSTNAME - $DATE" | mail -s "ALERTA CPU - LitumStudio" $EMAIL
fi

# Verificar uso de RAM
RAM_USAGE=$(free | grep Mem | awk '{printf "%.1f", ($3/$2) * 100.0}')
if (( $(echo "$RAM_USAGE > 85" | bc -l) )); then
    echo "ALERTA: Alto uso de RAM ($RAM_USAGE%) en $HOSTNAME - $DATE" | mail -s "ALERTA RAM - LitumStudio" $EMAIL
fi

# Verificar uso de disco
DISK_USAGE=$(df / | tail -1 | awk '{print $5}' | cut -d'%' -f1)
if [[ $DISK_USAGE -gt 85 ]]; then
    echo "ALERTA: Alto uso de disco ($DISK_USAGE%) en $HOSTNAME - $DATE" | mail -s "ALERTA DISCO - LitumStudio" $EMAIL
fi

# Verificar servicios Docker
if ! docker ps | grep -q litumstudio-app; then
    echo "ALERTA: Servicio LitumStudio no está ejecutándose en $HOSTNAME - $DATE" | mail -s "ALERTA SERVICIO - LitumStudio" $EMAIL
fi

# Verificar sitio web
if ! curl -f -s https://litumstudio.dev/api/health > /dev/null; then
    echo "ALERTA: Sitio web no responde en $HOSTNAME - $DATE" | mail -s "ALERTA WEB - LitumStudio" $EMAIL
fi
EOF

    chmod +x /usr/local/bin/litumstudio-monitor.sh
    
    # Configurar cron job
    (crontab -l 2>/dev/null; echo "*/15 * * * * /usr/local/bin/litumstudio-monitor.sh") | crontab -
    
    success "Alertas configuradas - se ejecutarán cada 15 minutos"
    echo "Script: /usr/local/bin/litumstudio-monitor.sh"
}

# 11. Reiniciar servicios
restart_services() {
    log "Reiniciando servicios..."
    
    echo "🔄 REINICIO DE SERVICIOS"
    echo "======================="
    
    if [[ -f "docker-compose.yml" ]]; then
        echo "Reiniciando servicios Docker..."
        docker-compose restart
        success "Servicios Docker reiniciados"
    fi
    
    # Reiniciar servicios del sistema
    echo "Reiniciando servicios del sistema..."
    systemctl restart nginx 2>/dev/null || warning "Nginx no instalado"
    systemctl restart fail2ban 2>/dev/null || warning "Fail2ban no instalado"
    
    success "Servicios reiniciados"
}

# 12. Diagnóstico completo
full_diagnosis() {
    log "Ejecutando diagnóstico completo del sistema..."
    
    echo "🔍 DIAGNÓSTICO COMPLETO"
    echo "======================"
    
    # Verificar servicios críticos
    echo "Servicios críticos:"
    for service in docker nginx ssh fail2ban; do
        if systemctl is-active --quiet $service; then
            success "$service: activo"
        else
            warning "$service: inactivo"
        fi
    done
    
    echo
    
    # Verificar puertos
    echo "Puertos abiertos:"
    if command -v netstat &> /dev/null; then
        netstat -tlnp | grep -E ":80 |:443 |:22 |:3000 " | while read line; do
            port=$(echo $line | awk '{print $4}' | cut -d: -f2)
            echo "  Puerto $port: abierto"
        done
    fi
    
    echo
    
    # Verificar conectividad
    echo "Conectividad:"
    if ping -c 1 google.com > /dev/null 2>&1; then
        success "Internet: OK"
    else
        error "Internet: Sin conexión"
    fi
    
    if ping -c 1 litumstudio.dev > /dev/null 2>&1; then
        success "DNS litumstudio.dev: OK"
    else
        warning "DNS litumstudio.dev: No resuelve"
    fi
    
    echo
    
    # Verificar Docker
    echo "Estado Docker:"
    if command -v docker &> /dev/null; then
        docker ps --format "table {{.Names}}\t{{.Status}}"
    else
        error "Docker no instalado"
    fi
    
    echo
    
    # Verificar espacio y rendimiento
    echo "Recursos críticos:"
    DISK_USAGE=$(df / | tail -1 | awk '{print $5}' | cut -d'%' -f1)
    RAM_USAGE=$(free | grep Mem | awk '{printf "%.0f", ($3/$2) * 100.0}')
    
    if [[ $DISK_USAGE -gt 90 ]]; then
        error "Disco: $DISK_USAGE% (CRÍTICO)"
    elif [[ $DISK_USAGE -gt 80 ]]; then
        warning "Disco: $DISK_USAGE% (ALTO)"
    else
        success "Disco: $DISK_USAGE% (OK)"
    fi
    
    if [[ $RAM_USAGE -gt 90 ]]; then
        error "RAM: $RAM_USAGE% (CRÍTICO)"
    elif [[ $RAM_USAGE -gt 80 ]]; then
        warning "RAM: $RAM_USAGE% (ALTO)"
    else
        success "RAM: $RAM_USAGE% (OK)"
    fi
}

# Función principal
main() {
    while true; do
        show_menu
        read -p "Selecciona una opción [0-12]: " choice
        
        case $choice in
            1) system_status ;;
            2) resource_monitoring ;;
            3) docker_status ;;
            4) system_logs ;;
            5) check_website ;;
            6) clean_system ;;
            7) full_backup ;;
            8) update_system ;;
            9) usage_stats ;;
            10) setup_alerts ;;
            11) restart_services ;;
            12) full_diagnosis ;;
            0) echo "👋 ¡Hasta luego!"; exit 0 ;;
            *) error "Opción inválida" ;;
        esac
        
        echo
        read -p "Presiona Enter para continuar..."
    done
}

# Verificar permisos
if [[ $EUID -ne 0 ]]; then
    warning "Algunas operaciones requieren permisos de root"
    echo "Para funcionalidad completa, ejecuta: sudo $0"
    echo
fi

# Verificar directorio
if [[ ! -f "docker-compose.yml" ]] && [[ ! -f "package.json" ]]; then
    warning "No estás en el directorio del proyecto LitumStudio"
    echo "Algunas funciones pueden no funcionar correctamente"
    echo
fi

# Inicio del script
main