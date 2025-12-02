/**
 * SERVICIO DE EMAIL - LITUMSTUDIO
 * Sistema profesional de notificaciones por email
 * Web, Apps & Digital Solutions
 */

const { sendMail } = require('./mailer');
const logger = require('../utils/logger');

class EmailService {
  constructor() {
    // Templates de email; transporte delegado a mailer.js
  }

  /**
   * Enviar notificación de nuevo contacto a LitumStudio
   */
  async sendContactNotification(contactData) {
    try {
      const emailTemplate = this.getContactNotificationTemplate(contactData);
      const to = process.env.ADMIN_EMAIL || 'litumstudio@litum3d.com';
      const subject = `🚀 Nuevo Contacto: ${contactData.tipoProyecto.toUpperCase()} - ${contactData.presupuesto}`;
      const result = await sendMail(to, subject, emailTemplate);
      return result;
    } catch (error) {
      logger.error('Error enviando notificación de contacto:', error);
      throw error;
    }
  }

  /**
   * Enviar respuesta automática al cliente
   */
  async sendAutoReply(clientEmail, clientName, contactData = null) {
    try {
      const emailTemplate = this.getAutoReplyTemplate(clientName, contactData);
      const subject = '✨ Gracias por contactar con LitumStudio - Te responderemos pronto';
      const result = await sendMail(clientEmail, subject, emailTemplate);
      return result;
    } catch (error) {
      logger.error('Error enviando auto-respuesta:', error);
      throw error;
    }
  }

  /**
   * Template HTML para notificación de contacto
   */
  getContactNotificationTemplate(data) {
    const tecnologiasHTML = data.tecnologias.map(tech => 
      `<span style="background: #667eea; color: white; padding: 4px 8px; border-radius: 12px; font-size: 12px; margin: 2px;">${tech}</span>`
    ).join(' ');

    const prioridadColor = {
      baja: '#10b981',
      media: '#f59e0b', 
      alta: '#ef4444',
      urgente: '#dc2626'
    };

    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Nuevo Contacto - LitumStudio</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Inter', Arial, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 1.5rem; font-weight: 700;">⚡ LitumStudio</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 0.5rem 0 0 0; font-size: 0.9rem;">Web, Apps & Digital Solutions</p>
        </div>

        <!-- Contenido -->
        <div style="padding: 2rem;">
          <div style="background: #f8fafc; border-radius: 15px; padding: 1.5rem; margin-bottom: 1.5rem; border-left: 4px solid #667eea;">
            <h2 style="color: #1e293b; margin: 0 0 1rem 0; font-size: 1.2rem;">🚀 Nuevo Cliente Potencial</h2>
            <p style="color: #64748b; margin: 0; font-size: 0.95rem;">Se ha recibido un nuevo formulario de contacto con los siguientes detalles:</p>
          </div>

          <!-- Información del Cliente -->
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
            <h3 style="color: #334155; margin: 0 0 1rem 0; font-size: 1rem; display: flex; align-items: center;">
              👤 Información del Cliente
            </h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 0.5rem 0; color: #64748b; font-weight: 500; width: 30%;">Nombre:</td>
                <td style="padding: 0.5rem 0; color: #1e293b; font-weight: 600;">${data.nombre}</td>
              </tr>
              <tr>
                <td style="padding: 0.5rem 0; color: #64748b; font-weight: 500;">Email:</td>
                <td style="padding: 0.5rem 0; color: #1e293b;"><a href="mailto:${data.email}" style="color: #667eea; text-decoration: none;">${data.email}</a></td>
              </tr>
              ${data.telefono ? `
              <tr>
                <td style="padding: 0.5rem 0; color: #64748b; font-weight: 500;">Teléfono:</td>
                <td style="padding: 0.5rem 0; color: #1e293b;"><a href="tel:${data.telefono}" style="color: #667eea; text-decoration: none;">${data.telefono}</a></td>
              </tr>` : ''}
              ${data.empresa ? `
              <tr>
                <td style="padding: 0.5rem 0; color: #64748b; font-weight: 500;">Empresa:</td>
                <td style="padding: 0.5rem 0; color: #1e293b; font-weight: 600;">${data.empresa}</td>
              </tr>` : ''}
            </table>
          </div>

          <!-- Información del Proyecto -->
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
            <h3 style="color: #334155; margin: 0 0 1rem 0; font-size: 1rem; display: flex; align-items: center;">
              🛠️ Detalles del Proyecto
            </h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 0.5rem 0; color: #64748b; font-weight: 500; width: 30%;">Tipo:</td>
                <td style="padding: 0.5rem 0; color: #1e293b; font-weight: 600; text-transform: uppercase;">${data.tipoProyecto.replace('-', ' ')}</td>
              </tr>
              <tr>
                <td style="padding: 0.5rem 0; color: #64748b; font-weight: 500;">Presupuesto:</td>
                <td style="padding: 0.5rem 0; color: #059669; font-weight: 700;">$${data.presupuesto}</td>
              </tr>
              <tr>
                <td style="padding: 0.5rem 0; color: #64748b; font-weight: 500;">Prioridad:</td>
                <td style="padding: 0.5rem 0;">
                  <span style="background: ${prioridadColor[data.prioridad]}; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase;">
                    ${data.prioridad}
                  </span>
                </td>
              </tr>
              ${data.tiempoEstimado ? `
              <tr>
                <td style="padding: 0.5rem 0; color: #64748b; font-weight: 500;">Tiempo:</td>
                <td style="padding: 0.5rem 0; color: #1e293b;">${data.tiempoEstimado.replace('-', ' ')}</td>
              </tr>` : ''}
            </table>
          </div>

          <!-- Tecnologías -->
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
            <h3 style="color: #334155; margin: 0 0 1rem 0; font-size: 1rem;">💻 Tecnologías Solicitadas</h3>
            <div style="line-height: 1.8;">
              ${tecnologiasHTML}
            </div>
          </div>

          <!-- Descripción -->
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
            <h3 style="color: #334155; margin: 0 0 1rem 0; font-size: 1rem;">📝 Descripción del Proyecto</h3>
            <p style="color: #475569; line-height: 1.6; margin: 0; white-space: pre-line;">${data.descripcion}</p>
          </div>

          <!-- Acciones -->
          <div style="text-align: center; padding: 1rem 0;">
            <a href="mailto:${data.email}?subject=Re: Tu consulta sobre ${data.tipoProyecto}" 
               style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1rem 2rem; border-radius: 50px; text-decoration: none; display: inline-block; font-weight: 600; margin: 0.5rem;">
              📧 Responder por Email
            </a>
            ${data.telefono ? `
            <a href="https://wa.me/${data.telefono.replace(/\D/g, '')}?text=Hola%20${data.nombre},%20hemos%20recibido%20tu%20consulta" 
               style="background: linear-gradient(135deg, #25d366 0%, #128c7e 100%); color: white; padding: 1rem 2rem; border-radius: 50px; text-decoration: none; display: inline-block; font-weight: 600; margin: 0.5rem;">
              📱 WhatsApp
            </a>` : ''}
          </div>
        </div>

        <!-- Footer -->
        <div style="background: #f8fafc; padding: 1.5rem; text-align: center; border-top: 1px solid #e2e8f0;">
          <p style="color: #64748b; margin: 0; font-size: 0.85rem;">
            Recibido el ${new Date().toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
          <p style="color: #94a3b8; margin: 0.5rem 0 0 0; font-size: 0.8rem;">
            LitumStudio - Web, Apps & Digital Solutions
          </p>
        </div>
      </div>
    </body>
    </html>`;
  }

  /**
   * Template HTML para auto-respuesta al cliente
   */
  getAutoReplyTemplate(clientName, contactData) {
    const tiempoRespuesta = contactData?.prioridad === 'urgente' ? '4-6 horas' : '24-48 horas';
    
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Gracias por contactar - LitumStudio</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Inter', Arial, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.1);">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 1.8rem; font-weight: 700;">⚡ LitumStudio</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 0.5rem 0 0 0; font-size: 1rem;">Web, Apps & Digital Solutions</p>
        </div>

        <!-- Contenido -->
        <div style="padding: 2rem;">
          <div style="text-align: center; margin-bottom: 2rem;">
            <div style="background: #10b981; width: 60px; height: 60px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 1rem;">
              <span style="color: white; font-size: 1.5rem;">✅</span>
            </div>
            <h2 style="color: #1e293b; margin: 0; font-size: 1.4rem; font-weight: 700;">¡Gracias por contactarnos!</h2>
          </div>

          <div style="background: #f8fafc; border-radius: 15px; padding: 1.5rem; margin-bottom: 1.5rem; text-align: center;">
            <p style="color: #334155; margin: 0 0 1rem 0; font-size: 1.1rem; font-weight: 600;">Hola ${clientName},</p>
            <p style="color: #64748b; margin: 0; line-height: 1.6;">
              Hemos recibido tu solicitud correctamente y estamos emocionados de trabajar contigo. 
              Nuestro equipo revisará los detalles de tu proyecto y te contactaremos en un plazo de 
              <strong style="color: #667eea;">${tiempoRespuesta}</strong>.
            </p>
          </div>

          <!-- Qué sigue -->
          <div style="background: white; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
            <h3 style="color: #334155; margin: 0 0 1rem 0; font-size: 1.1rem; display: flex; align-items: center;">
              🚀 ¿Qué sigue ahora?
            </h3>
            <div style="color: #64748b; line-height: 1.7;">
              <div style="display: flex; align-items: flex-start; margin-bottom: 0.8rem;">
                <span style="background: #667eea; color: white; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; margin-right: 0.8rem; flex-shrink: 0;">1</span>
                <span>Analizaremos tu proyecto y requerimientos técnicos</span>
              </div>
              <div style="display: flex; align-items: flex-start; margin-bottom: 0.8rem;">
                <span style="background: #667eea; color: white; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; margin-right: 0.8rem; flex-shrink: 0;">2</span>
                <span>Te contactaremos para una videollamada inicial</span>
              </div>
              <div style="display: flex; align-items: flex-start;">
                <span style="background: #667eea; color: white; width: 20px; height: 20px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; margin-right: 0.8rem; flex-shrink: 0;">3</span>
                <span>Elaboraremos una propuesta técnica y presupuesto detallado</span>
              </div>
            </div>
          </div>

          <!-- Contacto urgente -->
          <div style="background: linear-gradient(135deg, #25d366 0%, #128c7e 100%); border-radius: 12px; padding: 1.5rem; text-align: center; margin-bottom: 1.5rem;">
            <h3 style="color: white; margin: 0 0 0.5rem 0; font-size: 1rem;">💬 ¿Necesitas hablar urgentemente?</h3>
            <p style="color: rgba(255,255,255,0.9); margin: 0 0 1rem 0; font-size: 0.9rem;">
              Si tu proyecto es urgente, puedes contactarnos directamente por WhatsApp
            </p>
            <a href="https://wa.me/41772186229?text=Hola%20LitumStudio,%20soy%20${encodeURIComponent(clientName)}%20y%20necesito%20hablar%20urgentemente%20sobre%20mi%20proyecto" 
               style="background: white; color: #128c7e; padding: 0.8rem 1.5rem; border-radius: 25px; text-decoration: none; display: inline-block; font-weight: 600; font-size: 0.9rem;">
              📱 WhatsApp: +41 77 218 62 29
            </a>
          </div>

          <!-- Información adicional -->
          <div style="background: #fef3c7; border-radius: 12px; padding: 1.5rem; border-left: 4px solid #f59e0b;">
            <h4 style="color: #92400e; margin: 0 0 0.5rem 0; font-size: 0.95rem;">💡 Mientras tanto...</h4>
            <p style="color: #78350f; margin: 0; font-size: 0.9rem; line-height: 1.5;">
              Puedes revisar nuestro <a href="https://litumstudio.dev/portfolio" style="color: #667eea; text-decoration: none; font-weight: 600;">portfolio de proyectos</a> 
              para ver ejemplos de nuestro trabajo y preparar cualquier referencia visual que tengas en mente.
            </p>
          </div>
        </div>

        <!-- Footer -->
        <div style="background: #f8fafc; padding: 1.5rem; text-align: center; border-top: 1px solid #e2e8f0;">
          <div style="margin-bottom: 1rem;">
            <a href="mailto:litumstudio@litum3d.com" style="color: #667eea; text-decoration: none; margin: 0 1rem; font-size: 0.9rem;">
              📧 litumstudio@litum3d.com
            </a>
            <a href="https://wa.me/41772186229" style="color: #25d366; text-decoration: none; margin: 0 1rem; font-size: 0.9rem;">
              📱 +41 77 218 62 29
            </a>
          </div>
          <p style="color: #64748b; margin: 0; font-size: 0.8rem;">
            LitumStudio - Transformando ideas en soluciones digitales
          </p>
          <p style="color: #94a3b8; margin: 0.3rem 0 0 0; font-size: 0.75rem;">
            Este es un email automático, por favor no respondas a esta dirección.
          </p>
        </div>
      </div>
    </body>
    </html>`;
  }

  /**
   * Enviar email de prueba
   */
  async sendTestEmail(toEmail = 'test@example.com') {
    try {
      const html = `
        <div style="padding: 2rem; font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; border-radius: 10px; border: 1px solid #e2e8f0;">
          <h2 style="color: #667eea;">✅ Email Service Working!</h2>
          <p>Este es un email de prueba del servicio de LitumStudio.</p>
          <p><strong>Enviado:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Configuración:</strong> MAIL_HOST (unified mailer)</p>
        </div>
      `;
      const result = await sendMail(toEmail, '🧪 Test Email - LitumStudio Email Service', html);
      logger.info('✅ Email de prueba enviado correctamente', { messageId: result.messageId });
      return result;
    } catch (error) {
      logger.error('❌ Error enviando email de prueba:', error);
      throw error;
    }
  }
}

// Crear instancia singleton del servicio
const emailService = new EmailService();

module.exports = emailService;