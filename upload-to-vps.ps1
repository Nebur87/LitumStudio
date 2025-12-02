# LitumStudio Portfolio - Script PowerShell para subir al VPS
# Automatiza el proceso de upload y deployment desde Windows

param(
    [string]$VpsIp = "",
    [string]$VpsUser = "root",
    [string]$VpsPath = "/var/www/litumstudio",
    [string]$SshKey = "",
    [switch]$Help
)

# Colores para output
function Write-Log {
    param([string]$Message, [string]$Color = "Blue")
    Write-Host "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $Message" -ForegroundColor $Color
}

function Write-Success {
    param([string]$Message)
    Write-Host "[SUCCESS] $Message" -ForegroundColor Green
}

function Write-Error {
    param([string]$Message)
    Write-Host "[ERROR] $Message" -ForegroundColor Red
    exit 1
}

function Write-Warning {
    param([string]$Message)
    Write-Host "[WARNING] $Message" -ForegroundColor Yellow
}

# Mostrar ayuda
if ($Help) {
    Write-Host "🚀 LitumStudio Portfolio - Upload to VPS"
    Write-Host "========================================="
    Write-Host ""
    Write-Host "Uso: .\upload-to-vps.ps1 [opciones]"
    Write-Host ""
    Write-Host "Opciones:"
    Write-Host "  -VpsIp IP           IP del VPS"
    Write-Host "  -VpsUser USER       Usuario SSH (default: root)"
    Write-Host "  -VpsPath PATH       Ruta remota del proyecto (default: /var/www/litumstudio)"
    Write-Host "  -SshKey PATH        Ruta a la clave SSH privada"
    Write-Host "  -Help              Mostrar esta ayuda"
    Write-Host ""
    Write-Host "Ejemplos:"
    Write-Host "  .\upload-to-vps.ps1 -VpsIp 198.51.100.10"
    Write-Host "  .\upload-to-vps.ps1 -VpsIp 198.51.100.10 -VpsUser litumstudio"
    exit 0
}

Write-Host "🚀 Subiendo LitumStudio Portfolio al VPS..." -ForegroundColor Cyan
Write-Host ""

# Verificar que estamos en el directorio correcto
if (-not (Test-Path "package.json") -or -not (Test-Path "docker-compose.yml")) {
    Write-Error "Ejecuta este script desde la raíz del proyecto LitumStudio"
}

# Verificar si tiene WSL o Git Bash
$HasWSL = Get-Command wsl -ErrorAction SilentlyContinue
$HasScp = Get-Command scp -ErrorAction SilentlyContinue

if (-not $HasScp -and -not $HasWSL) {
    Write-Error "Necesitas WSL, Git Bash o un cliente SSH. Opciones:
    1. Instalar Git for Windows: https://git-scm.windows.com/
    2. Instalar WSL: wsl --install
    3. Usar WinSCP (interfaz gráfica): https://winscp.net/"
}

# Solicitar IP del VPS si no se proporcionó
if (-not $VpsIp) {
    Write-Host "📋 Configuración del VPS" -ForegroundColor Cyan
    Write-Host "========================"
    $VpsIp = Read-Host "IP del VPS"
    
    if (-not $VpsIp) {
        Write-Error "IP del VPS es requerida"
    }
}

# Solicitar usuario si es el default
if ($VpsUser -eq "root") {
    $inputUser = Read-Host "Usuario SSH (default: root)"
    if ($inputUser) {
        $VpsUser = $inputUser
    }
}

# Configurar método de conexión
$UsePassword = $true
if (-not $SshKey) {
    $sshKeyChoice = Read-Host "¿Tienes clave SSH privada? (y/N)"
    if ($sshKeyChoice -eq "y" -or $sshKeyChoice -eq "Y") {
        $SshKey = Read-Host "Ruta a la clave SSH (ej: ~/.ssh/id_rsa)"
        if (Test-Path $SshKey) {
            $UsePassword = $false
            Write-Success "Usando clave SSH: $SshKey"
        } else {
            Write-Warning "Archivo de clave no encontrado, usando contraseña"
        }
    }
}

# Mostrar configuración
Write-Host ""
Write-Log "Configuración:"
Write-Host "  VPS IP: $VpsIp"
Write-Host "  Usuario: $VpsUser"
Write-Host "  Ruta remota: $VpsPath"
Write-Host "  Método auth: $(if ($UsePassword) { "Contraseña" } else { "Clave SSH" })"
Write-Host ""

# Preparar comando SSH
if ($UsePassword) {
    $SshCmd = "ssh -o StrictHostKeyChecking=no"
    $ScpCmd = "scp -o StrictHostKeyChecking=no"
} else {
    $SshCmd = "ssh -i `"$SshKey`" -o StrictHostKeyChecking=no"
    $ScpCmd = "scp -i `"$SshKey`" -o StrictHostKeyChecking=no"
}

# Test de conexión SSH
Write-Log "Probando conexión SSH al VPS..."
$testConnection = ""
try {
    if ($HasWSL) {
        $testConnection = wsl bash -c "$SshCmd ${VpsUser}@${VpsIp} 'echo Conexion exitosa'"
    } else {
        # Usar Git Bash si está disponible
        $testConnection = & bash -c "$SshCmd ${VpsUser}@${VpsIp} 'echo Conexion exitosa'"
    }
} catch {
    $testConnection = ""
}

if ($testConnection -eq "Conexion exitosa") {
    Write-Success "Conexión SSH establecida"
} else {
    Write-Error "No se pudo conectar al VPS. Verifica IP, usuario y credenciales"
}

# Crear directorio temporal para los archivos
Write-Log "Preparando archivos para subir..."
$TempDir = "$env:TEMP\litumstudio-upload-$(Get-Date -Format 'yyyyMMddHHmmss')"
New-Item -ItemType Directory -Path $TempDir -Force | Out-Null

# Lista de archivos/directorios a excluir
$ExcludePatterns = @(
    "node_modules",
    ".git",
    "logs",
    "uploads",
    "*.log"
)

# Copiar archivos excluyendo lo innecesario
Write-Log "Copiando archivos (excluyendo node_modules, .git, logs)..."
Get-ChildItem -Path . -Recurse | Where-Object {
    $relativePath = $_.FullName.Substring((Get-Location).Path.Length + 1)
    $shouldExclude = $false
    
    foreach ($pattern in $ExcludePatterns) {
        if ($relativePath -like "*$pattern*") {
            $shouldExclude = $true
            break
        }
    }
    
    -not $shouldExclude
} | ForEach-Object {
    $destPath = Join-Path $TempDir $_.FullName.Substring((Get-Location).Path.Length + 1)
    $destDir = Split-Path $destPath -Parent
    
    if (-not (Test-Path $destDir)) {
        New-Item -ItemType Directory -Path $destDir -Force | Out-Null
    }
    
    if (-not $_.PSIsContainer) {
        Copy-Item $_.FullName $destPath
    }
}

# Crear .env si no existe
if (-not (Test-Path "$TempDir\.env") -and (Test-Path ".env.example")) {
    Copy-Item ".env.example" "$TempDir\.env"
    Write-Warning "Se copió .env.example como .env - recuerda configurarlo en el VPS"
}

Write-Success "Archivos preparados en $TempDir"

# Comprimir archivos para subida más rápida
Write-Log "Comprimiendo archivos..."
$ZipPath = "$env:TEMP\litumstudio-upload.zip"
Compress-Archive -Path "$TempDir\*" -DestinationPath $ZipPath -Force

Write-Log "Subiendo archivos al VPS..."

# Ejecutar comandos de subida directamente
Write-Log "Creando directorio remoto..."
$createDirCmd = "$SshCmd ${VpsUser}@${VpsIp} `"sudo mkdir -p $VpsPath && sudo chown -R ${VpsUser}:${VpsUser} $VpsPath`""
try {
    if ($HasWSL) {
        wsl bash -c $createDirCmd
    } else {
        & bash -c $createDirCmd
    }
} catch {
    Write-Error "Error creando directorio remoto: $_"
}

Write-Log "Subiendo archivo comprimido..."
$uploadCmd = "$ScpCmd `"$ZipPath`" ${VpsUser}@${VpsIp}:/tmp/litumstudio-upload.zip"
try {
    if ($HasWSL) {
        wsl bash -c $uploadCmd
    } else {
        & bash -c $uploadCmd
    }
} catch {
    Write-Error "Error subiendo archivo: $_"
}

Write-Log "Descomprimiendo archivos en el VPS..."
$extractCmd = "$SshCmd ${VpsUser}@${VpsIp} `"cd $VpsPath && rm -rf * && unzip -q /tmp/litumstudio-upload.zip && rm /tmp/litumstudio-upload.zip && chmod +x *.sh`""
try {
    if ($HasWSL) {
        wsl bash -c $extractCmd
    } else {
        & bash -c $extractCmd
    }
} catch {
    Write-Error "Error descomprimiendo archivos: $_"
}

if ($LASTEXITCODE -eq 0) {
    Write-Success "Archivos subidos correctamente"
} else {
    Write-Error "Error al subir archivos"
}

# Limpiar archivos temporales
Remove-Item -Path $TempDir -Recurse -Force
Remove-Item -Path $ZipPath -Force

# Verificar archivos subidos
Write-Log "Verificando archivos en el VPS..."
$verifyCmd = "$SshCmd ${VpsUser}@${VpsIp} `"cd $VpsPath && ls -la`""
try {
    if ($HasWSL) {
        wsl bash -c $verifyCmd
    } else {
        & bash -c $verifyCmd
    }
} catch {
    Write-Warning "No se pudo verificar los archivos en el VPS"
}

Write-Host ""
Write-Success "🎉 Proyecto subido exitosamente al VPS!"
Write-Host ""

# Preguntar si ejecutar deployment automático
$deployChoice = Read-Host "¿Ejecutar deployment automático ahora? (Y/n)"
if ($deployChoice -ne "n" -and $deployChoice -ne "N") {
    Write-Log "Ejecutando deployment en el VPS..."
    
    # Ejecutar deployment
    $deployCmd = "$SshCmd ${VpsUser}@${VpsIp} `"cd $VpsPath && sudo ./deploy.sh`""
    try {
        if ($HasWSL) {
            wsl bash -c $deployCmd
        } else {
            & bash -c $deployCmd
        }
    } catch {
        Write-Error "Error durante el deployment: $_"
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Success "🚀 Deployment completado!"
        
        # Verificar el sitio
        if (Test-Path ".env.example") {
            $domain = (Get-Content ".env.example" | Where-Object { $_ -like "SITE_URL=*" }) -replace "SITE_URL=https?://", ""
            if ($domain) {
                Write-Log "Verificando sitio web..."
                try {
                    $response = Invoke-WebRequest -Uri "https://$domain/api/health" -UseBasicParsing -TimeoutSec 10
                    if ($response.StatusCode -eq 200) {
                        Write-Success "✅ Sitio web funcionando: https://$domain"
                    }
                } catch {
                    Write-Warning "⚠️ Sitio web no responde aún, puede tardar unos minutos"
                    Write-Host "  Verifica en: https://$domain"
                }
            }
        }
    } else {
        Write-Error "Error durante el deployment"
    }
} else {
    Write-Host ""
    Write-Log "Para hacer deployment manualmente, conecta al VPS y ejecuta:"
    Write-Host "  ssh ${VpsUser}@${VpsIp}"
    Write-Host "  cd $VpsPath"
    Write-Host "  sudo ./deploy.sh"
}

Write-Host ""
Write-Log "Comandos útiles para el VPS:"
Write-Host "  Conectar SSH: ssh ${VpsUser}@${VpsIp}"
Write-Host "  Ver logs: docker-compose logs -f"
Write-Host "  Monitoreo: sudo ./vps-monitor.sh"
Write-Host "  Gestión SSL: sudo ./ssl-manager.sh"
Write-Host ""
Write-Success "¡Tu LitumStudio Portfolio está listo! 🌟"