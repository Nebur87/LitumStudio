#!/bin/bash

# LitumStudio Portfolio - Setup Inicial de VPS
# Script para configurar un VPS limpio para el deployment

echo "🌐 Configuración inicial de VPS para LitumStudio Portfolio..."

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
    exit 1
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Verificar que se ejecuta como root
if [[ $EUID -eq 0 ]]; then
    warning "Ejecutándose como root. Se creará un usuario no-root para mayor seguridad."
    CREATE_USER=true
else
    log "Ejecutándose como usuario normal: $USER"
    CREATE_USER=false
fi

# Detectar sistema operativo
detect_os() {
    log "Detectando sistema operativo..."
    
    if [[ -f /etc/os-release ]]; then
        . /etc/os-release
        OS=$NAME
        VER=$VERSION_ID
        success "Sistema detectado: $OS $VER"
    else
        error "No se pudo detectar el sistema operativo"
    fi
}

# Actualizar sistema
update_system() {
    log "Actualizando sistema..."
    
    if [[ "$OS" == *"Ubuntu"* ]] || [[ "$OS" == *"Debian"* ]]; then
        apt update && apt upgrade -y
        apt install -y curl wget git unzip software-properties-common htop nano
    elif [[ "$OS" == *"CentOS"* ]] || [[ "$OS" == *"Red Hat"* ]]; then
        yum update -y
        yum install -y curl wget git unzip htop nano epel-release
    elif [[ "$OS" == *"Rocky"* ]] || [[ "$OS" == *"AlmaLinux"* ]]; then
        dnf update -y
        dnf install -y curl wget git unzip htop nano epel-release
    else
        warning "Sistema operativo no reconocido automáticamente"
    fi
    
    success "Sistema actualizado"
}

# Crear usuario litumstudio
create_user() {
    if [[ $CREATE_USER == true ]]; then
        log "Creando usuario 'litumstudio'..."
        
        if id "litumstudio" &>/dev/null; then
            success "Usuario 'litumstudio' ya existe"
        else
            useradd -m -s /bin/bash litumstudio
            usermod -aG sudo litumstudio
            
            # Configurar SSH keys si existen
            if [[ -f /root/.ssh/authorized_keys ]]; then
                mkdir -p /home/litumstudio/.ssh
                cp /root/.ssh/authorized_keys /home/litumstudio/.ssh/
                chown -R litumstudio:litumstudio /home/litumstudio/.ssh
                chmod 700 /home/litumstudio/.ssh
                chmod 600 /home/litumstudio/.ssh/authorized_keys
            fi
            
            success "Usuario 'litumstudio' creado"
            warning "Configura una contraseña: passwd litumstudio"
        fi
    fi
}

# Configurar firewall
setup_firewall() {
    log "Configurando firewall..."
    
    if command -v ufw &> /dev/null; then
        # Ubuntu/Debian
        ufw --force reset
        ufw default deny incoming
        ufw default allow outgoing
        ufw allow ssh
        ufw allow http
        ufw allow https
        echo "y" | ufw enable
        success "UFW configurado"
    elif command -v firewall-cmd &> /dev/null; then
        # CentOS/RHEL
        systemctl enable firewalld
        systemctl start firewalld
        firewall-cmd --permanent --add-service=ssh
        firewall-cmd --permanent --add-service=http
        firewall-cmd --permanent --add-service=https
        firewall-cmd --reload
        success "Firewalld configurado"
    else
        warning "No se encontró firewall automático. Configura manualmente."
    fi
}

# Instalar Docker
install_docker() {
    log "Instalando Docker..."
    
    if command -v docker &> /dev/null; then
        success "Docker ya está instalado"
        docker --version
    else
        # Usar script oficial de Docker
        curl -fsSL https://get.docker.com -o get-docker.sh
        sh get-docker.sh
        
        # Agregar usuario al grupo docker
        if [[ $CREATE_USER == true ]]; then
            usermod -aG docker litumstudio
        else
            usermod -aG docker $USER
        fi
        
        # Habilitar Docker para inicio automático
        systemctl enable docker
        systemctl start docker
        
        success "Docker instalado y configurado"
    fi
}

# Instalar Docker Compose
install_docker_compose() {
    log "Instalando Docker Compose..."
    
    if command -v docker-compose &> /dev/null; then
        success "Docker Compose ya está instalado"
        docker-compose --version
    else
        # Instalar última versión de Docker Compose
        COMPOSE_VERSION=$(curl -s https://api.github.com/repos/docker/compose/releases/latest | grep 'tag_name' | cut -d\" -f4)
        curl -L "https://github.com/docker/compose/releases/download/${COMPOSE_VERSION}/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
        chmod +x /usr/local/bin/docker-compose
        
        success "Docker Compose instalado: $COMPOSE_VERSION"
    fi
}

# Instalar Node.js (opcional, para desarrollo)
install_nodejs() {
    read -p "¿Instalar Node.js para desarrollo local? (y/N): " -n 1 -r
    echo
    
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        log "Instalando Node.js..."
        
        # Instalar Node.js 18 LTS
        curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
        apt-get install -y nodejs
        
        # Instalar PM2 globalmente
        npm install -g pm2
        
        success "Node.js y PM2 instalados"
        node --version
        npm --version
        pm2 --version
    fi
}

# Configurar directorios del proyecto
setup_directories() {
    log "Configurando directorios del proyecto..."
    
    PROJECT_DIR="/var/www/litumstudio"
    BACKUP_DIR="/backups/litumstudio"
    LOG_DIR="/var/log/litumstudio"
    
    # Crear directorios
    mkdir -p $PROJECT_DIR
    mkdir -p $BACKUP_DIR
    mkdir -p $LOG_DIR
    
    # Configurar permisos
    if [[ $CREATE_USER == true ]]; then
        chown -R litumstudio:litumstudio $PROJECT_DIR
        chown -R litumstudio:litumstudio $BACKUP_DIR
        chown -R litumstudio:litumstudio $LOG_DIR
    else
        chown -R $USER:$USER $PROJECT_DIR
        chown -R $USER:$USER $BACKUP_DIR
        chown -R $USER:$USER $LOG_DIR
    fi
    
    success "Directorios configurados"
    echo "  - Proyecto: $PROJECT_DIR"
    echo "  - Backups: $BACKUP_DIR"
    echo "  - Logs: $LOG_DIR"
}

# Configurar swap (para VPS con poca RAM)
setup_swap() {
    log "Configurando swap..."
    
    # Verificar si ya existe swap
    if swapon --show | grep -q "/swapfile"; then
        success "Swap ya está configurado"
        free -h
    else
        # Crear archivo swap de 2GB
        fallocate -l 2G /swapfile
        chmod 600 /swapfile
        mkswap /swapfile
        swapon /swapfile
        
        # Hacer permanente
        echo '/swapfile none swap sw 0 0' >> /etc/fstab
        
        # Configurar swappiness
        echo 'vm.swappiness=10' >> /etc/sysctl.conf
        
        success "Swap de 2GB configurado"
        free -h
    fi
}

# Instalar herramientas de monitoreo
install_monitoring() {
    log "Instalando herramientas de monitoreo..."
    
    if [[ "$OS" == *"Ubuntu"* ]] || [[ "$OS" == *"Debian"* ]]; then
        apt install -y htop iotop netstat-inet tree ncdu
    elif [[ "$OS" == *"CentOS"* ]] || [[ "$OS" == *"Red Hat"* ]] || [[ "$OS" == *"Rocky"* ]] || [[ "$OS" == *"AlmaLinux"* ]]; then
        yum install -y htop iotop net-tools tree ncdu || dnf install -y htop iotop net-tools tree ncdu
    fi
    
    success "Herramientas de monitoreo instaladas"
}

# Configurar logrotate para Docker
setup_logrotate() {
    log "Configurando rotación de logs..."
    
    cat > /etc/logrotate.d/docker << 'EOF'
/var/lib/docker/containers/*/*.log {
    rotate 7
    daily
    compress
    size=1M
    missingok
    delaycompress
    copytruncate
}
EOF
    
    success "Logrotate configurado para Docker"
}

# Configurar límites del sistema
configure_limits() {
    log "Configurando límites del sistema..."
    
    # Aumentar límites de archivos abiertos
    cat >> /etc/security/limits.conf << 'EOF'
* soft nofile 65536
* hard nofile 65536
root soft nofile 65536
root hard nofile 65536
EOF
    
    # Configurar límites del kernel
    cat >> /etc/sysctl.conf << 'EOF'
# LitumStudio optimizations
net.core.somaxconn = 65535
net.ipv4.tcp_max_tw_buckets = 1440000
net.ipv4.ip_local_port_range = 5000 65000
net.ipv4.tcp_fin_timeout = 15
net.ipv4.tcp_window_scaling = 1
net.ipv4.tcp_max_syn_backlog = 3240000
EOF
    
    sysctl -p
    
    success "Límites del sistema optimizados"
}

# Instalar fail2ban para seguridad
install_fail2ban() {
    read -p "¿Instalar Fail2ban para protección SSH? (Y/n): " -n 1 -r
    echo
    
    if [[ ! $REPLY =~ ^[Nn]$ ]]; then
        log "Instalando Fail2ban..."
        
        if [[ "$OS" == *"Ubuntu"* ]] || [[ "$OS" == *"Debian"* ]]; then
            apt install -y fail2ban
        elif [[ "$OS" == *"CentOS"* ]] || [[ "$OS" == *"Red Hat"* ]] || [[ "$OS" == *"Rocky"* ]] || [[ "$OS" == *"AlmaLinux"* ]]; then
            yum install -y fail2ban || dnf install -y fail2ban
        fi
        
        # Configurar fail2ban para SSH
        cat > /etc/fail2ban/jail.local << 'EOF'
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 3

[sshd]
enabled = true
port = ssh
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
EOF
        
        systemctl enable fail2ban
        systemctl start fail2ban
        
        success "Fail2ban instalado y configurado"
    fi
}

# Crear script de información del sistema
create_info_script() {
    log "Creando script de información del sistema..."
    
    cat > /usr/local/bin/vps-info << 'EOF'
#!/bin/bash
echo "=== INFORMACIÓN DEL VPS LITUMSTUDIO ==="
echo "Fecha: $(date)"
echo "Uptime: $(uptime -p)"
echo "OS: $(lsb_release -d | cut -f2)"
echo "Kernel: $(uname -r)"
echo
echo "=== RECURSOS ==="
echo "CPU:"
lscpu | grep "Model name" | cut -d: -f2 | xargs
echo "RAM:"
free -h | grep Mem | awk '{print "  Total: "$2", Usado: "$3", Libre: "$4}'
echo "Disco:"
df -h / | tail -1 | awk '{print "  Total: "$2", Usado: "$3", Libre: "$4", Uso: "$5}'
echo
echo "=== SERVICIOS ==="
echo "Docker: $(systemctl is-active docker)"
echo "Nginx: $(systemctl is-active nginx 2>/dev/null || echo "no instalado")"
echo "Fail2ban: $(systemctl is-active fail2ban 2>/dev/null || echo "no instalado")"
echo
echo "=== RED ==="
echo "IP Externa: $(curl -s https://ipinfo.io/ip)"
echo "IP Interna: $(hostname -I | awk '{print $1}')"
echo
echo "=== DOCKER ==="
if command -v docker &> /dev/null; then
    docker --version
    echo "Containers activos: $(docker ps --format 'table {{.Names}}\t{{.Status}}' | tail -n +2)"
fi
EOF
    
    chmod +x /usr/local/bin/vps-info
    success "Script vps-info creado. Ejecuta: vps-info"
}

# Función principal
main() {
    echo "🚀 Setup inicial de VPS para LitumStudio Portfolio"
    echo "=================================================="
    
    detect_os
    update_system
    create_user
    setup_firewall
    install_docker
    install_docker_compose
    install_nodejs
    setup_directories
    setup_swap
    install_monitoring
    setup_logrotate
    configure_limits
    install_fail2ban
    create_info_script
    
    echo
    success "🎉 Setup inicial completado!"
    echo
    log "Próximos pasos:"
    echo "  1. Reiniciar el VPS: reboot"
    echo "  2. Conectar como usuario litumstudio (si se creó)"
    echo "  3. Clonar el proyecto en /var/www/litumstudio"
    echo "  4. Configurar DNS para apuntar a este servidor"
    echo "  5. Ejecutar ./deploy.sh desde el directorio del proyecto"
    echo
    log "Comandos útiles:"
    echo "  - Información del VPS: vps-info"
    echo "  - Monitoreo recursos: htop"
    echo "  - Ver logs Docker: docker-compose logs -f"
    echo "  - Estado servicios: systemctl status docker"
    echo
    warning "¡No olvides configurar contraseñas seguras!"
    
    if [[ $CREATE_USER == true ]]; then
        echo
        warning "Configura contraseña para el usuario litumstudio:"
        echo "  passwd litumstudio"
    fi
}

# Ejecutar setup
main