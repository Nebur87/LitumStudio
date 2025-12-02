# LitumStudio Portfolio - Script Simple para Windows
# Version basica que funciona con WinSCP o manual

Write-Host "LitumStudio Portfolio - Upload Simple a VPS" -ForegroundColor Cyan
Write-Host ""

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "package.json") -or -not (Test-Path "docker-compose.yml")) {
    Write-Host "❌ Ejecuta este script desde la raíz del proyecto LitumStudio" -ForegroundColor Red
    exit 1
}

# Solicitar informacion del VPS
Write-Host "Informacion del VPS" -ForegroundColor Yellow
Write-Host "======================"
$VpsIp = Read-Host "IP del VPS"
$VpsUser = Read-Host "Usuario SSH (default: root)"
if (-not $VpsUser) { $VpsUser = "root" }

Write-Host ""
Write-Host "Configuracion:" -ForegroundColor Green
Write-Host "  IP: $VpsIp"
Write-Host "  Usuario: $VpsUser"
Write-Host ""

# Preparar archivos
Write-Host "Preparando archivos..." -ForegroundColor Blue
$BackupDir = "backup_for_vps_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null

# Lista de archivos importantes a copiar
$FilesToCopy = @(
    "package.json",
    "server.js",
    "docker-compose.yml",
    "Dockerfile",
    "nginx.conf",
    "ecosystem.config.js",
    ".env.example",
    "healthcheck.js",
    # "mongo-init.js",  # Obsoleto: proyecto migrado a MySQL
    "*.sh",
    "*.md",
    "routes",
    "models", 
    "middleware",
    "config",
    "utils",
    "services",
    "css",
    "js",
    "img",
    "views",
    "index.html"
)

# Copiar archivos
foreach ($item in $FilesToCopy) {
    if (Test-Path $item) {
        if ((Get-Item $item).PSIsContainer) {
            # Es directorio
            Copy-Item -Path $item -Destination "$BackupDir\" -Recurse -Force
        } else {
            # Es archivo o patron
            Copy-Item -Path $item -Destination "$BackupDir\" -Force
        }
        Write-Host "  Copiado: $item" -ForegroundColor Green
    }
}

# Crear .env desde .env.example
if (Test-Path ".env.example") {
    Copy-Item ".env.example" "$BackupDir\.env"
    Write-Host "  Creado .env desde .env.example" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Archivos preparados en: $BackupDir" -ForegroundColor Green

# Comprimir archivos
Write-Host "Comprimiendo archivos..." -ForegroundColor Blue
$ZipFile = "litumstudio-portfolio.zip"
if (Test-Path $ZipFile) { Remove-Item $ZipFile }
Compress-Archive -Path "$BackupDir\*" -DestinationPath $ZipFile -CompressionLevel Optimal

Write-Host "Archivo creado: $ZipFile" -ForegroundColor Green

# Mostrar instrucciones
Write-Host ""
Write-Host "PROXIMOS PASOS:" -ForegroundColor Cyan
Write-Host "=================="
Write-Host ""
Write-Host "OPCION 1: WinSCP (Recomendado para Windows)" -ForegroundColor Yellow
Write-Host "   1. Descargar WinSCP: https://winscp.net/"
Write-Host "   2. Conectar con:"
Write-Host "      - Host: $VpsIp"
Write-Host "      - Usuario: $VpsUser" 
Write-Host "      - Puerto: 22"
Write-Host "   3. Navegar a: /var/www/litumstudio"
Write-Host "   4. Subir el archivo: $ZipFile"
Write-Host ""

Write-Host "OPCION 2: Linea de comandos (si tienes SSH)" -ForegroundColor Yellow
Write-Host "   # Subir archivo"
Write-Host "   scp $ZipFile ${VpsUser}@${VpsIp}:/tmp/"
Write-Host ""

Write-Host "COMANDOS EN EL VPS (ejecutar despues de subir):" -ForegroundColor Yellow
Write-Host "   ssh ${VpsUser}@${VpsIp}"
Write-Host "   sudo mkdir -p /var/www/litumstudio"
Write-Host "   cd /var/www/litumstudio"
Write-Host "   sudo unzip /tmp/$ZipFile"
Write-Host "   sudo chown -R `$USER:`$USER /var/www/litumstudio"
Write-Host "   chmod +x *.sh"
Write-Host ""
Write-Host "   # Configurar variables de entorno"
Write-Host "   nano .env"
Write-Host ""
Write-Host "   # Ejecutar deployment"
Write-Host "   sudo ./deploy.sh"
Write-Host ""

Write-Host "CONFIGURACION .env IMPORTANTE:" -ForegroundColor Red
Write-Host "   Cambiar estas variables en el archivo .env:"
Write-Host "   - Variables MySQL (DB_HOST, DB_USER, DB_PASS, DB_NAME)"
Write-Host "   - JWT_SECRET con valor seguro"
Write-Host "   - EMAIL_PASS con tu app password de Gmail"
Write-Host "   - REDIS_PASSWORD con password segura"
Write-Host ""

Write-Host "CONFIGURACION DNS:" -ForegroundColor Red
Write-Host "   En tu proveedor de dominio, crear registros:"
Write-Host "   A    @      $VpsIp"
Write-Host "   A    www    $VpsIp"
Write-Host ""

# Limpiar archivos temporales
Remove-Item -Path $BackupDir -Recurse -Force

Write-Host "Listo! Sigue las instrucciones de arriba para deployar." -ForegroundColor Green
Write-Host ""
Write-Host "Soporte: litumstudio@litum3d.com" -ForegroundColor Blue

# Abrir directorio actual para facilitar el acceso al ZIP
Start-Process explorer.exe -ArgumentList (Get-Location).Path