const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  pool: true,
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendOtpEmail(toEmail, otp) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`[DEV OTP] Email: ${toEmail} | OTP: ${otp}`);
    return;
  }

  await transporter.sendMail({
    from: `"Production Management" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: 'Your Login OTP Code',
    text: `Your 6-digit OTP is: ${otp}. It is valid for 5 minutes.`,
    html: `<p>Your 6-digit OTP is: <b>${otp}</b></p><p>Valid for 5 minutes.</p>`,
  });
}

module.exports = { sendOtpEmail };
