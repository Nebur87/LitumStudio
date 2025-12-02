#!/bin/bash

# LitumStudio Portfolio - Script para subir proyecto al VPS
# Automatiza el proceso de upload y deployment

echo "🚀 Subiendo LitumStudio Portfolio al VPS..."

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

# Variables por defecto (personalizar según tu VPS)
VPS_IP=""
VPS_USER="root"
VPS_PATH="/var/www/litumstudio"
SSH_KEY=""
USE_PASSWORD=true

# Función para mostrar ayuda
show_help() {
    echo "Uso: $0 [opciones]"
    echo
    echo "Opciones:"
    echo "  -i, --ip IP           IP del VPS"
    echo "  -u, --user USER       Usuario SSH (default: root)"
    echo "  -k, --key PATH        Ruta a la clave SSH privada"
    echo "  -p, --path PATH       Ruta remota del proyecto (default: /var/www/litumstudio)"
    echo "  -h, --help           Mostrar esta ayuda"
    echo
    echo "Ejemplos:"
    echo "  $0 -i 198.51.100.10"
    echo "  $0 -i 198.51.100.10 -u litumstudio -k ~/.ssh/id_rsa"
}

# Procesar argumentos
while [[ $# -gt 0 ]]; do
    case $1 in
        -i|--ip)
            VPS_IP="$2"
            shift 2
            ;;
        -u|--user)
            VPS_USER="$2"
            shift 2
            ;;
        -k|--key)
            SSH_KEY="$2"
            USE_PASSWORD=false
            shift 2
            ;;
        -p|--path)
            VPS_PATH="$2"
            shift 2
            ;;
        -h|--help)
            show_help
            exit 0
            ;;
        *)
            error "Opción desconocida: $1"
            ;;
    esac
done

# Solicitar IP del VPS si no se proporcionó
if [[ -z "$VPS_IP" ]]; then
    echo "📋 Configuración del VPS"
    echo "========================"
    read -p "IP del VPS: " VPS_IP
    
    if [[ -z "$VPS_IP" ]]; then
        error "IP del VPS es requerida"
    fi
fi

# Solicitar usuario si no se proporcionó
if [[ "$VPS_USER" == "root" ]]; then
    read -p "Usuario SSH (default: root): " input_user
    if [[ -n "$input_user" ]]; then
        VPS_USER="$input_user"
    fi
fi

# Preguntar sobre método de autenticación
if [[ "$USE_PASSWORD" == true ]]; then
    read -p "¿Tienes clave SSH privada? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        read -p "Ruta a la clave SSH: " SSH_KEY
        if [[ -f "$SSH_KEY" ]]; then
            USE_PASSWORD=false
            success "Usando clave SSH: $SSH_KEY"
        else
            warning "Archivo de clave no encontrado, usando contraseña"
        fi
    fi
fi

# Configurar comando SSH
if [[ "$USE_PASSWORD" == false ]]; then
    SSH_CMD="ssh -i $SSH_KEY -o StrictHostKeyChecking=no"
    SCP_CMD="scp -i $SSH_KEY -o StrictHostKeyChecking=no"
    RSYNC_CMD="rsync -avz -e 'ssh -i $SSH_KEY -o StrictHostKeyChecking=no'"
else
    SSH_CMD="ssh -o StrictHostKeyChecking=no"
    SCP_CMD="scp -o StrictHostKeyChecking=no"
    RSYNC_CMD="rsync -avz -e 'ssh -o StrictHostKeyChecking=no'"
fi

# Mostrar configuración
echo
log "Configuración:"
echo "  VPS IP: $VPS_IP"
echo "  Usuario: $VPS_USER"
echo "  Ruta remota: $VPS_PATH"
echo "  Método auth: $([ "$USE_PASSWORD" == true ] && echo "Contraseña" || echo "Clave SSH")"
echo

# Verificar que estamos en el directorio correcto
if [[ ! -f "package.json" ]] || [[ ! -f "docker-compose.yml" ]]; then
    error "Ejecuta este script desde la raíz del proyecto LitumStudio"
fi

# Test de conexión SSH
log "Probando conexión SSH al VPS..."
if $SSH_CMD $VPS_USER@$VPS_IP "echo 'Conexión exitosa'" 2>/dev/null; then
    success "Conexión SSH establecida"
else
    error "No se pudo conectar al VPS. Verifica IP, usuario y credenciales"
fi

# Crear directorio remoto si no existe
log "Preparando directorio remoto..."
$SSH_CMD $VPS_USER@$VPS_IP "sudo mkdir -p $VPS_PATH && sudo chown -R $VPS_USER:$VPS_USER $VPS_PATH"

# Preparar archivos para subir
log "Preparando archivos para subir..."
TEMP_DIR="/tmp/litumstudio-upload-$(date +%s)"
mkdir -p "$TEMP_DIR"

# Copiar archivos excluyendo lo innecesario
rsync -av --exclude='node_modules' \
          --exclude='.git' \
          --exclude='logs' \
          --exclude='uploads' \
          --exclude='*.log' \
          --exclude='.env' \
          ./ "$TEMP_DIR/"

# Crear archivo .env de ejemplo si no existe
if [[ ! -f "$TEMP_DIR/.env" ]] && [[ -f ".env.example" ]]; then
    cp .env.example "$TEMP_DIR/.env"
    warning "Se copió .env.example como .env - recuerda configurarlo en el VPS"
fi

success "Archivos preparados en $TEMP_DIR"

# Subir archivos al VPS
log "Subiendo archivos al VPS..."
eval "$RSYNC_CMD --delete $TEMP_DIR/ $VPS_USER@$VPS_IP:$VPS_PATH/"

if [[ $? -eq 0 ]]; then
    success "Archivos subidos correctamente"
else
    error "Error al subir archivos"
fi

# Limpiar archivos temporales
rm -rf "$TEMP_DIR"

# Configurar permisos en el VPS
log "Configurando permisos..."
$SSH_CMD $VPS_USER@$VPS_IP "cd $VPS_PATH && chmod +x *.sh"

# Verificar archivos subidos
log "Verificando archivos en el VPS..."
$SSH_CMD $VPS_USER@$VPS_IP "cd $VPS_PATH && ls -la"

echo
success "🎉 Proyecto subido exitosamente al VPS!"
echo

# Preguntar si ejecutar deployment automático
read -p "¿Ejecutar deployment automático ahora? (Y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Nn]$ ]]; then
    log "Ejecutando deployment en el VPS..."
    
    # Mostrar en tiempo real la ejecución del deployment
    $SSH_CMD $VPS_USER@$VPS_IP "cd $VPS_PATH && sudo ./deploy.sh" || {
        error "Error durante el deployment"
    }
    
    echo
    success "🚀 Deployment completado!"
    
    # Verificar el sitio
    DOMAIN=$(grep "SITE_URL" .env.example 2>/dev/null | cut -d'=' -f2 | sed 's/https\?:\/\///')
    if [[ -n "$DOMAIN" ]]; then
        log "Verificando sitio web..."
        if curl -f -s "https://$DOMAIN/api/health" > /dev/null; then
            success "✅ Sitio web funcionando: https://$DOMAIN"
        else
            warning "⚠️ Sitio web no responde aún, puede tardar unos minutos"
            echo "  Verifica en: https://$DOMAIN"
        fi
    fi
else
    echo
    log "Para hacer deployment manualmente, conecta al VPS y ejecuta:"
    echo "  ssh $VPS_USER@$VPS_IP"
    echo "  cd $VPS_PATH"
    echo "  sudo ./deploy.sh"
fi

echo
log "Comandos útiles para el VPS:"
echo "  Conectar SSH: ssh $VPS_USER@$VPS_IP"
echo "  Ver logs: docker-compose logs -f"
echo "  Monitoreo: sudo ./vps-monitor.sh"
echo "  Gestión SSL: sudo ./ssl-manager.sh"
echo
success "¡Tu LitumStudio Portfolio está listo! 🌟"