const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

exports.sendLoginEmail = async ({ to, name, loginUrl }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Login to your account',
    html: `
      <p>Hi ${name},</p>
      <p>Your account has been created successfully.</p>
      <p>Click the button below to login:</p>
      <p>
        <a href="${loginUrl}" 
           style="padding:10px 15px;background:#000;color:#fff;text-decoration:none;">
          Login to your account
        </a>
      </p>
      <p>If you did not request this, please ignore this email.</p>
    `,
  });
};
