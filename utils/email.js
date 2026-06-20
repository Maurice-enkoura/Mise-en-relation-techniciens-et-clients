const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"DepanTech" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
};

const sendWelcomeEmail = async (email, name, role) => {
  const subject = 'Bienvenue sur DepanTech !';
  const html = `
    <h1>Bonjour ${name},</h1>
    <p>Bienvenue sur DepanTech, la plateforme de mise en relation avec des techniciens qualifiés.</p>
    ${role === 'technicien' ? `
      <p>⚠️ Votre compte est en attente de validation par un administrateur.</p>
      <p>Vous recevrez un email dès son activation.</p>
    ` : `
      <p>Vous pouvez dès maintenant publier votre demande de dépannage.</p>
    `}
    <p>À bientôt sur DepanTech !</p>
  `;
  return sendEmail(email, subject, html);
};

const sendApprovalEmail = async (email, name) => {
  const subject = 'Votre compte technicien est activé !';
  const html = `
    <h1>Bonjour ${name},</h1>
    <p>Félicitations ! Votre compte technicien a été approuvé par l'administrateur.</p>
    <p>Vous pouvez maintenant :</p>
    <ul>
      <li>Consulter les demandes disponibles</li>
      <li>Envoyer des devis</li>
      <li>Gérer vos interventions</li>
    </ul>
    <p>Connectez-vous dès maintenant !</p>
  `;
  return sendEmail(email, subject, html);
};

module.exports = { sendEmail, sendWelcomeEmail, sendApprovalEmail };