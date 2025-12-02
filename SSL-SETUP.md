# 🔒 Configuración SSL Automática - LitumStudio Portfolio

Este documento explica cómo configurar SSL automático con Let's Encrypt para tu portfolio de LitumStudio.

## 🎯 Descripción General

La configuración SSL automática incluye:
- Certificados SSL gratuitos de Let's Encrypt
- Renovación automática cada 2 meses
- Configuración Nginx optimizada para HTTPS
- Redirección automática HTTP → HTTPS
- Headers de seguridad (HSTS, CSP, etc.)
- Monitoreo y alertas de expiración

## ⚡ Configuración Rápida

### 1. Verificar Requisitos
```bash
# Hacer el script ejecutable
chmod +x check-ssl-requirements.sh

# Ejecutar verificación
sudo ./check-ssl-requirements.sh
```

### 2. Configurar DNS
Antes de ejecutar SSL, asegúrate que tus dominios apunten a tu servidor:

```
Tipo: A
Nombre: litumstudio.dev
Valor: [IP_DE_TU_SERVIDOR]

Tipo: A  
Nombre: www.litumstudio.dev
Valor: [IP_DE_TU_SERVIDOR]
```

### 3. Configurar SSL
```bash
# Hacer el script ejecutable
chmod +x setup-ssl.sh

# Ejecutar configuración SSL
sudo ./setup-ssl.sh
```

## 📋 Requisitos Previos

### Requisitos del Sistema
- ✅ Ubuntu 18.04+ o CentOS 7+
- ✅ Acceso root (sudo)
- ✅ Docker y Docker Compose instalados
- ✅ Puertos 80 y 443 abiertos
- ✅ Conectividad a Internet

### Requisitos DNS
- ✅ Dominio apuntando a tu servidor IP
- ✅ Subdominio www configurado
- ✅ Propagación DNS completada (24-48h)

### Verificar DNS
```bash
# Verificar resolución de dominio
dig +short litumstudio.dev

# Verificar subdominio www
dig +short www.litumstudio.dev

# Ambos deben devolver la IP de tu servidor
```

## 🔧 Configuración Manual

Si prefieres configurar manualmente o tienes requisitos específicos:

### 1. Instalar Certbot
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install certbot python3-certbot-nginx

# CentOS/RHEL
sudo yum install epel-release
sudo yum install certbot python3-certbot-nginx
```

### 2. Obtener Certificados
```bash
# Método standalone (sin servidor web)
sudo certbot certonly --standalone \
  --email litumstudio@litum3d.com \
  --agree-tos \
  --domains litumstudio.dev,www.litumstudio.dev

# O método webroot (con servidor web funcionando)
sudo certbot certonly --webroot \
  -w /var/www/html \
  --email litumstudio@litum3d.com \
  --agree-tos \
  -d litumstudio.dev \
  -d www.litumstudio.dev
```

### 3. Configurar Renovación Automática
```bash
# Crear servicio systemd
sudo tee /etc/systemd/system/certbot-renewal.service > /dev/null <<EOF
[Unit]
Description=Certbot Renewal
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
ExecStart=/usr/bin/certbot renew --quiet --deploy-hook "systemctl reload nginx"
EOF

# Crear timer
sudo tee /etc/systemd/system/certbot-renewal.timer > /dev/null <<EOF
[Unit]
Description=Run certbot renewal twice daily
Requires=certbot-renewal.service

[Timer]
OnCalendar=*-*-* 00,12:00:00
RandomizedDelaySec=3600
Persistent=true

[Install]
WantedBy=timers.target
EOF

# Habilitar timer
sudo systemctl daemon-reload
sudo systemctl enable --now certbot-renewal.timer
```

## 🛠️ Gestión SSL

### Script de Gestión
Usa el script interactivo para gestionar tus certificados:

```bash
chmod +x ssl-manager.sh
sudo ./ssl-manager.sh
```

Opciones disponibles:
1. **Verificar estado** - Revisar validez y expiración
2. **Renovar certificados** - Forzar renovación
3. **Comprobar configuración** - Test SSL completo
4. **Ver logs** - Revisar logs de renovación
5. **Test HTTPS** - Verificar conectividad y headers
6. **Info certificado** - Detalles técnicos
7. **Backup** - Respaldar certificados
8. **Restaurar** - Restaurar desde backup
9. **Monitoreo** - Configurar alertas automáticas

### Comandos Útiles

```bash
# Verificar estado de certificados
sudo certbot certificates

# Test de renovación (sin renovar)
sudo certbot renew --dry-run

# Renovar manualmente
sudo certbot renew

# Ver logs de Let's Encrypt
sudo tail -f /var/log/letsencrypt/letsencrypt.log

# Verificar timer de renovación
systemctl status certbot-renewal.timer
systemctl list-timers certbot-renewal.timer
```

## 🔍 Verificación SSL

### Test Local
```bash
# Verificar certificado
openssl s_client -connect litumstudio.dev:443 -servername litumstudio.dev

# Verificar fecha de expiración
openssl s_client -connect litumstudio.dev:443 -servername litumstudio.dev 2>/dev/null | openssl x509 -noout -dates

# Test de redirección HTTP
curl -I http://litumstudio.dev

# Test HTTPS
curl -I https://litumstudio.dev
```

### Test Online
- **SSL Labs**: https://www.ssllabs.com/ssltest/analyze.html?d=litumstudio.dev
- **SSL Shopper**: https://www.sslshopper.com/ssl-checker.html#hostname=litumstudio.dev

## 🚨 Solución de Problemas

### Error: "Challenge Failed"
```bash
# Verificar que el dominio apunte al servidor
dig +short litumstudio.dev

# Verificar firewall
sudo ufw status
sudo firewall-cmd --list-all

# Verificar que no hay otro servidor web corriendo
sudo netstat -tlnp | grep :80
sudo netstat -tlnp | grep :443
```

### Error: "Rate Limited"
Let's Encrypt tiene límites de tasa:
- 50 certificados por dominio registrado por semana
- 5 certificados duplicados por semana
- 300 órdenes pendientes por cuenta

Esperar o usar el ambiente de staging:
```bash
certbot --test-cert --dry-run
```

### Error: "DNS Problem"
```bash
# Verificar propagación DNS
dig @8.8.8.8 litumstudio.dev
dig @1.1.1.1 litumstudio.dev

# Herramientas online
# https://dnschecker.org
# https://whatsmydns.net
```

### Certificado No Se Renueva
```bash
# Verificar timer
sudo systemctl status certbot-renewal.timer

# Test manual de renovación
sudo certbot renew --dry-run

# Ver logs
sudo journalctl -u certbot-renewal.service
```

## 🔒 Configuración de Seguridad

### Headers de Seguridad Incluidos
```nginx
# HSTS - Forzar HTTPS por 1 año
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

# Prevenir clickjacking
X-Frame-Options: DENY

# Prevenir MIME type sniffing
X-Content-Type-Options: nosniff

# XSS Protection
X-XSS-Protection: 1; mode=block

# Referrer Policy
Referrer-Policy: strict-origin-when-cross-origin
```

### Configuración TLS Moderna
```nginx
# Solo protocolos seguros
ssl_protocols TLSv1.2 TLSv1.3;

# Ciphers seguros
ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512;

# OCSP Stapling para mejor rendimiento
ssl_stapling on;
ssl_stapling_verify on;
```

## 📧 Monitoreo y Alertas

### Configurar Alertas por Email
El script `ssl-manager.sh` incluye configuración de monitoreo:

```bash
sudo ./ssl-manager.sh
# Seleccionar opción 9: Configurar monitoreo automático
```

Esto configurará:
- Script que verifica diariamente la expiración
- Alerta por email 7 días antes del vencimiento
- Cron job automático

### Monitoreo Manual
```bash
# Script personalizado para verificar expiración
cat > check-ssl-expiry.sh << 'EOF'
#!/bin/bash
DOMAIN="litumstudio.dev"
DAYS_THRESHOLD=30

EXPIRY_DATE=$(openssl s_client -connect $DOMAIN:443 -servername $DOMAIN 2>/dev/null | openssl x509 -noout -enddate | cut -d= -f2)
EXPIRY_EPOCH=$(date -d "$EXPIRY_DATE" +%s)
CURRENT_EPOCH=$(date +%s)
DAYS_LEFT=$(( ($EXPIRY_EPOCH - $CURRENT_EPOCH) / 86400 ))

if [ $DAYS_LEFT -le $DAYS_THRESHOLD ]; then
    echo "⚠️ Certificado SSL expira en $DAYS_LEFT días"
    # Enviar email o notificación
fi
EOF

chmod +x check-ssl-expiry.sh
```

## 🔄 Backup y Restauración

### Crear Backup
```bash
# Backup completo de certificados
sudo tar -czf ssl-backup-$(date +%Y%m%d).tar.gz /etc/letsencrypt

# O usar el script de gestión
sudo ./ssl-manager.sh
# Seleccionar opción 7: Backup de certificados
```

### Restaurar Backup
```bash
# Restaurar desde backup
sudo tar -xzf ssl-backup-YYYYMMDD.tar.gz -C /

# O usar el script de gestión
sudo ./ssl-manager.sh
# Seleccionar opción 8: Restaurar certificados desde backup
```

## 📚 Referencias

- **Let's Encrypt**: https://letsencrypt.org/docs/
- **Certbot**: https://certbot.eff.org/
- **Mozilla SSL Config**: https://ssl-config.mozilla.org/
- **SSL Best Practices**: https://github.com/ssllabs/research/wiki/SSL-and-TLS-Deployment-Best-Practices

---

**LitumStudio** - Web, Apps & Digital Solutions  
Para soporte: litumstudio@litum3d.com