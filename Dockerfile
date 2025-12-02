# Dockerfile para LitumStudio Portfolio
FROM node:18-alpine

# Información del mantenedor
LABEL maintainer="LitumStudio <litumstudio@litum3d.com>"
LABEL description="LitumStudio Portfolio - Web, Apps & Digital Solutions"

# Establecer directorio de trabajo
WORKDIR /app

# Instalar PM2 globalmente
RUN npm install pm2 -g

# Copiar package.json y package-lock.json (si existe)
COPY package*.json ./

# Instalar dependencias
RUN npm ci --only=production && npm cache clean --force

# Copiar código fuente
COPY . .

# Crear usuario no root para seguridad
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# Cambiar propietario de archivos
RUN chown -R nextjs:nodejs /app
USER nextjs

# Exponer puerto
EXPOSE 3000

# Configurar variables de entorno
ENV NODE_ENV=production
ENV PORT=3000

# Comando de salud
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Comando para iniciar la aplicación
CMD ["pm2-runtime", "start", "ecosystem.config.js"]