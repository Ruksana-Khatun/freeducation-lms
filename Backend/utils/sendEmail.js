import nodemailer from "nodemailer";

const sendEmail = async ({ email, subject, message }) => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USERNAME;
  const pass = process.env.SMTP_PASSWORD;
  const fromEmail = process.env.SMTP_FROM_EMAIL || user;

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP credentials (SMTP_HOST, SMTP_USERNAME, SMTP_PASSWORD) are not set in .env"
    );
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });

  await transporter.sendMail({
    from: fromEmail,
    to: email,
    subject,
    html: message,
  });
};

export default sendEmail;
