# 🚀 Guía de Deployment Rápido VPS

## ⚡ Deployment en 5 Minutos

### 1. Preparar VPS
```bash
# Conectar al VPS
ssh root@tu-ip-vps

# Ejecutar setup automático
wget https://raw.githubusercontent.com/litumstudio/portfolio/main/vps-setup.sh
chmod +x vps-setup.sh
sudo ./vps-setup.sh
```

### 2. Subir Proyecto
```bash
# Clonar proyecto
cd /var/www/litumstudio
git clone https://github.com/tu-usuario/litumstudio-portfolio.git .

# Configurar variables
cp .env.example .env
nano .env
```

### 3. Configurar DNS
En tu proveedor de dominio:
```
A     @              [IP_VPS]
A     www            [IP_VPS]
```

### 4. Deployar
```bash
# Verificar requisitos SSL
npm run ssl:check

# Deployment automático con SSL
npm run deploy
```

## 🎯 Comandos Rápidos

```bash
# Setup inicial VPS
npm run vps:setup

# Deployment completo
npm run deploy

# Monitoreo y mantenimiento
npm run vps:monitor

# Gestión SSL
npm run ssl:manage

# Backup completo
npm run backup

# Información del VPS
npm run vps:info
```

## 🔧 Solución Rápida de Problemas

### SSL No Funciona
```bash
npm run ssl:check
npm run ssl:setup
```

### Servicios Caídos
```bash
npm run vps:monitor
# Seleccionar opción 11: Reiniciar servicios
```

### Sitio Lento
```bash
npm run vps:monitor  
# Seleccionar opción 2: Monitoreo de recursos
```

### Espacio Lleno
```bash
npm run vps:monitor
# Seleccionar opción 6: Limpiar sistema
```

---

**¡Tu LitumStudio Portfolio estará online en minutos!** 🌍✨