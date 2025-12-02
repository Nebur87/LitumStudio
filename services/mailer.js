const nodemailer = require('nodemailer');
require('dotenv').config();
const logger = require('../utils/logger');

const {
  MAIL_HOST,
  MAIL_PORT = 587,
  MAIL_USER,
  MAIL_PASS,
  MAIL_FROM = 'LitumStudio <litumstudio@litum3d.com>'
} = process.env;

let transporter;

function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: MAIL_HOST,
    port: Number(MAIL_PORT),
    secure: Number(MAIL_PORT) === 465,
    auth: {
      user: MAIL_USER,
      pass: MAIL_PASS
    }
  });
  return transporter;
}

async function sendMail(to, subject, html) {
  const tx = getTransporter();
  const mail = { from: MAIL_FROM, to, subject, html };
  const res = await tx.sendMail(mail);
  logger.info('📧 Email enviado', { to, subject, messageId: res.messageId });
  return res;
}

module.exports = { sendMail };
