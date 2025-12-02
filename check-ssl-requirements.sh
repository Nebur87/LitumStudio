#!/bin/bash

# LitumStudio Portfolio - Verificación de Requisitos SSL
# Verificar que todo esté listo antes de configurar SSL

echo "🔍 Verificando requisitos para configuración SSL automática..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Función para logging
log() {
    echo -e "${BLUE}[CHECK]${NC} $1"
}

error() {
    echo -e "${RED}[✗]${NC} $1"
}

success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[⚠]${NC} $1"
}

# Variables
DOMAIN="litumstudio.dev"
WWW_DOMAIN="www.litumstudio.dev"
EXTERNAL_IP=""
DOMAIN_IP=""
WWW_IP=""
CHECKS_PASSED=0
TOTAL_CHECKS=10

# 1. Verificar permisos de root
check_root_permissions() {
    log "Verificando permisos de administrador..."
    if [[ $EUID -eq 0 ]]; then
        success "Permisos de root disponibles"
        ((CHECKS_PASSED++))
    else
        error "Se requieren permisos de root para configurar SSL"
        echo "  Ejecuta: sudo ./setup-ssl.sh"
    fi
}

# 2. Verificar sistema operativo
check_os() {
    log "Verificando sistema operativo..."
    if [[ -f /etc/debian_version ]]; then
        success "Sistema Debian/Ubuntu detectado"
        ((CHECKS_PASSED++))
    elif [[ -f /etc/redhat-release ]]; then
        success "Sistema RedHat/CentOS detectado"
        ((CHECKS_PASSED++))
    else
        error "Sistema operativo no soportado automáticamente"
        echo "  Instala Certbot manualmente para tu sistema"
    fi
}

# 3. Verificar conectividad a internet
check_internet() {
    log "Verificando conectividad a internet..."
    if ping -c 1 google.com > /dev/null 2>&1; then
        success "Conectividad a internet OK"
        ((CHECKS_PASSED++))
    else
        error "No hay conectividad a internet"
        echo "  Se requiere internet para obtener certificados SSL"
    fi
}

# 4. Obtener IP externa
get_external_ip() {
    log "Obteniendo IP externa del servidor..."
    EXTERNAL_IP=$(curl -s --max-time 10 https://ipinfo.io/ip 2>/dev/null)
    if [[ -n "$EXTERNAL_IP" ]]; then
        success "IP externa: $EXTERNAL_IP"
        ((CHECKS_PASSED++))
    else
        warning "No se pudo obtener la IP externa"
        echo "  Verifica manualmente que los dominios apunten al servidor"
    fi
}

# 5. Verificar resolución DNS del dominio principal
check_domain_dns() {
    log "Verificando DNS para $DOMAIN..."
    DOMAIN_IP=$(dig +short $DOMAIN 2>/dev/null)
    if [[ -n "$DOMAIN_IP" ]]; then
        success "DNS resuelto para $DOMAIN: $DOMAIN_IP"
        if [[ "$DOMAIN_IP" == "$EXTERNAL_IP" ]]; then
            success "DNS apunta correctamente al servidor"
            ((CHECKS_PASSED++))
        else
            error "DNS no apunta a este servidor"
            echo "  Esperado: $EXTERNAL_IP, Actual: $DOMAIN_IP"
        fi
    else
        error "No se pudo resolver $DOMAIN"
        echo "  Configura el registro A en tu proveedor DNS"
    fi
}

# 6. Verificar resolución DNS del subdominio www
check_www_dns() {
    log "Verificando DNS para $WWW_DOMAIN..."
    WWW_IP=$(dig +short $WWW_DOMAIN 2>/dev/null)
    if [[ -n "$WWW_IP" ]]; then
        success "DNS resuelto para $WWW_DOMAIN: $WWW_IP"
        if [[ "$WWW_IP" == "$EXTERNAL_IP" ]]; then
            success "DNS www apunta correctamente al servidor"
            ((CHECKS_PASSED++))
        else
            error "DNS www no apunta a este servidor"
            echo "  Esperado: $EXTERNAL_IP, Actual: $WWW_IP"
        fi
    else
        error "No se pudo resolver $WWW_DOMAIN"
        echo "  Configura el registro A o CNAME en tu proveedor DNS"
    fi
}

# 7. Verificar que los puertos estén abiertos
check_ports() {
    log "Verificando puertos HTTP y HTTPS..."
    
    # Puerto 80
    if netstat -tuln | grep -q ":80 "; then
        success "Puerto 80 (HTTP) disponible"
    else
        warning "Puerto 80 no está en uso - será necesario para verificación inicial"
    fi
    
    # Puerto 443
    if netstat -tuln | grep -q ":443 "; then
        success "Puerto 443 (HTTPS) disponible"
    else
        warning "Puerto 443 no está en uso - se configurará con SSL"
    fi
    
    ((CHECKS_PASSED++))
}

# 8. Verificar Docker
check_docker() {
    log "Verificando Docker..."
    if command -v docker &> /dev/null; then
        if systemctl is-active --quiet docker; then
            success "Docker instalado y funcionando"
            ((CHECKS_PASSED++))
        else
            error "Docker instalado pero no está funcionando"
            echo "  Ejecuta: systemctl start docker"
        fi
    else
        error "Docker no está instalado"
        echo "  Instala Docker antes de continuar"
    fi
}

# 9. Verificar Docker Compose
check_docker_compose() {
    log "Verificando Docker Compose..."
    if command -v docker-compose &> /dev/null; then
        success "Docker Compose disponible"
        ((CHECKS_PASSED++))
    else
        error "Docker Compose no está instalado"
        echo "  Instala Docker Compose antes de continuar"
    fi
}

# 10. Verificar archivos del proyecto
check_project_files() {
    log "Verificando archivos del proyecto..."
    local files_ok=true
    
    if [[ ! -f "docker-compose.yml" ]]; then
        error "docker-compose.yml no encontrado"
        files_ok=false
    fi
    
    if [[ ! -f "nginx.conf" ]]; then
        error "nginx.conf no encontrado"
        files_ok=false
    fi
    
    if [[ ! -f ".env.example" ]]; then
        error ".env.example no encontrado"
        files_ok=false
    fi
    
    if [[ $files_ok == true ]]; then
        success "Todos los archivos del proyecto están disponibles"
        ((CHECKS_PASSED++))
    fi
}

# Función para mostrar el resumen
show_summary() {
    echo
    echo "📋 RESUMEN DE VERIFICACIÓN"
    echo "=========================="
    echo "Checks completados: $CHECKS_PASSED/$TOTAL_CHECKS"
    
    if [[ $CHECKS_PASSED -eq $TOTAL_CHECKS ]]; then
        success "✅ Todos los requisitos cumplidos - LISTO PARA SSL"
        echo
        echo "🚀 Puedes proceder con la configuración SSL:"
        echo "  sudo ./setup-ssl.sh"
    elif [[ $CHECKS_PASSED -ge 8 ]]; then
        warning "⚠️ La mayoría de requisitos cumplidos - REVISAR MANUALMENTE"
        echo
        echo "🔧 Revisa los elementos marcados con [✗] antes de continuar"
        echo "  Puedes intentar: sudo ./setup-ssl.sh"
    else
        error "❌ MUCHOS REQUISITOS FALTANTES - NO LISTO"
        echo
        echo "🔧 Corrige los problemas antes de configurar SSL"
    fi
    
    echo
    echo "📚 Ayuda adicional:"
    echo "  - Configuración DNS: Apunta $DOMAIN y $WWW_DOMAIN a $EXTERNAL_IP"
    echo "  - Firewall: Permite tráfico en puertos 80 y 443"
    echo "  - Docker: Asegúrate que esté instalado y funcionando"
}

# Función principal
main() {
    echo "🔒 LitumStudio Portfolio - Verificación de Requisitos SSL"
    echo "========================================================="
    echo
    
    check_root_permissions
    check_os
    check_internet
    get_external_ip
    check_domain_dns
    check_www_dns
    check_ports
    check_docker
    check_docker_compose
    check_project_files
    
    show_summary
}

# Ejecutar verificación
main