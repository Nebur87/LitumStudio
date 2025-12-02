#!/bin/bash

# LitumStudio Portfolio - Script de Deployment para VPS
# Ejecutar con: bash deploy.sh

echo "🚀 Iniciando deployment de LitumStudio Portfolio..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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

# Verificar si estamos en el directorio correcto
if [ ! -f "package.json" ]; then
    error "package.json no encontrado. Ejecuta este script desde la raíz del proyecto."
fi

# Verificar si Docker está instalado
if ! command -v docker &> /dev/null; then
    error "Docker no está instalado. Instálalo primero."
fi

# Verificar si Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    error "Docker Compose no está instalado. Instálalo primero."
fi

# Crear directorio de logs si no existe
log "Creando directorios necesarios..."
mkdir -p logs uploads ssl

# Verificar variables de entorno
if [ ! -f ".env" ]; then
    warning "Archivo .env no encontrado. Copiando desde .env.example..."
    cp .env.example .env
    warning "IMPORTANTE: Edita el archivo .env con tus configuraciones antes de continuar."
    read -p "¿Has configurado el archivo .env? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        error "Configura el archivo .env antes de continuar."
    fi
fi

# Construir imágenes Docker
log "Construyendo imágenes Docker..."
docker-compose build || error "Error al construir las imágenes Docker"

# Detener contenedores existentes
log "Deteniendo contenedores existentes..."
docker-compose down

# Iniciar servicios
log "Iniciando servicios..."
docker-compose up -d || error "Error al iniciar los servicios"

# Esperar a que los servicios estén listos
log "Esperando a que los servicios estén listos..."
sleep 10

# Verificar que los servicios están corriendo
log "Verificando servicios..."
if docker-compose ps | grep -q "Up"; then
    success "Servicios iniciados correctamente"
else
    error "Algunos servicios no se iniciaron correctamente"
fi

# Ejecutar seeding de datos (opcional)
read -p "¿Quieres ejecutar el seeding de datos de ejemplo? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    log "Ejecutando seeding de datos..."
    docker-compose exec litumstudio-app npm run seed
fi

# Mostrar información de servicios
echo
success "🎉 Deployment completado!"
echo
log "Servicios disponibles:"
echo "  - Aplicación: http://localhost:3000"
echo "  - Redis: localhost:6379"
echo
log "Para ver logs en tiempo real:"
echo "  docker-compose logs -f"
echo
log "Para detener los servicios:"
echo "  docker-compose down"
echo
log "Para reiniciar los servicios:"
echo "  docker-compose restart"
echo