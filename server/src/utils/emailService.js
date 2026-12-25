const nodemailer = require('nodemailer');

const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user,
      pass,
    },
  });
};

const sendWelcomeEmail = async ({ to, name }) => {
  if (process.env.NODE_ENV === 'test') {
    return { sent: false, reason: 'skipped_in_test' };
  }

  const transporter = createTransporter();
  if (!transporter) {
    console.warn(
      'Email service not configured: set EMAIL_USER and EMAIL_APP_PASSWORD in server/.env to send registration emails.'
    );
    return { sent: false, reason: 'not_configured' };
  }

  const safeName = name || 'Engineer';

  await transporter.sendMail({
    from: `"CloudPulse" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Welcome to CloudPulse — Registration Confirmed',
    text: `Hi ${safeName},\n\nWelcome to CloudPulse! Your account (${to}) has been successfully registered.\n\nYou can now sign in to monitor services, report incidents, and collaborate with your team.\n\n— CloudPulse Ops`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; background-color: #F4F1EA; padding: 32px; color: #1A1918;">
        <div style="max-width: 520px; margin: 0 auto; background-color: #FAF8F4; border: 1px solid #D6D0C4; border-radius: 16px; padding: 28px;">
          <p style="font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #6E6A63; margin: 0 0 8px;">CLOUDPULSE · INCIDENT OPS</p>
          <h1 style="font-size: 22px; margin: 0 0 16px; color: #1A1918;">Welcome to CloudPulse, ${safeName}</h1>
          <p style="font-size: 14px; line-height: 1.6; color: #4A4742; margin: 0 0 16px;">
            Your account (<strong>${to}</strong>) has been successfully registered. You can now sign in to monitor microservices, report technical incidents, and track resolution progress.
          </p>
          <div style="padding: 12px 16px; background-color: #EAE5DC; border-radius: 10px; font-size: 13px; color: #1A1918;">
            <strong>Role:</strong> Engineer
          </div>
          <p style="font-size: 12px; color: #8A847C; margin: 20px 0 0;">
            If you did not create this account, please ignore this email.
          </p>
        </div>
      </div>
    `,
  });

  return { sent: true };
};

module.exports = { sendWelcomeEmail };
