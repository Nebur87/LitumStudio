@echo off
REM LitumStudio Portfolio - Script de Deployment para Windows
REM Ejecutar con: deploy.bat

echo 🚀 Iniciando deployment de LitumStudio Portfolio...

REM Verificar si estamos en el directorio correcto
if not exist "package.json" (
    echo [ERROR] package.json no encontrado. Ejecuta este script desde la raiz del proyecto.
    pause
    exit /b 1
)

REM Verificar si Docker está instalado
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker no está instalado. Instalalo primero.
    pause
    exit /b 1
)

REM Verificar si Docker Compose está instalado
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker Compose no está instalado. Instalalo primero.
    pause
    exit /b 1
)

echo [INFO] Creando directorios necesarios...
if not exist "logs" mkdir logs
if not exist "uploads" mkdir uploads
if not exist "ssl" mkdir ssl

REM Verificar variables de entorno
if not exist ".env" (
    echo [WARNING] Archivo .env no encontrado. Copiando desde .env.example...
    copy .env.example .env
    echo [WARNING] IMPORTANTE: Edita el archivo .env con tus configuraciones antes de continuar.
    set /p input="¿Has configurado el archivo .env? (y/N): "
    if /i not "%input%"=="y" (
        echo [ERROR] Configura el archivo .env antes de continuar.
        pause
        exit /b 1
    )
)

echo [INFO] Construyendo imágenes Docker...
docker-compose build
if %errorlevel% neq 0 (
    echo [ERROR] Error al construir las imágenes Docker
    pause
    exit /b 1
)

echo [INFO] Deteniendo contenedores existentes...
docker-compose down

echo [INFO] Iniciando servicios...
docker-compose up -d
if %errorlevel% neq 0 (
    echo [ERROR] Error al iniciar los servicios
    pause
    exit /b 1
)

echo [INFO] Esperando a que los servicios estén listos...
timeout /t 10 /nobreak > nul

echo [INFO] Verificando servicios...
docker-compose ps

echo.
echo [SUCCESS] 🎉 Deployment completado!
echo.
echo [INFO] Servicios disponibles:
echo   - Aplicación: http://localhost:3000
echo   - Redis: localhost:6379
echo.
echo [INFO] Para ver logs en tiempo real:
echo   docker-compose logs -f
echo.
echo [INFO] Para detener los servicios:
echo   docker-compose down
echo.
echo [INFO] Para reiniciar los servicios:
echo   docker-compose restart
echo.

set /p input="¿Quieres ejecutar el seeding de datos de ejemplo? (y/N): "
if /i "%input%"=="y" (
    echo [INFO] Ejecutando seeding de datos...
    docker-compose exec litumstudio-app npm run seed
)

pause