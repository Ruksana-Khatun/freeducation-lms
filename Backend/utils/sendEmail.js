import nodemailer from "nodemailer";

const sendEmail = async ({ email, subject, message }) => {
  const brevoApiKey = process.env.BREVO_API_KEY?.trim();
  if (brevoApiKey) {
    const senderEmail = (
      process.env.BREVO_SENDER_EMAIL || process.env.SMTP_FROM_EMAIL || ""
    ).trim();
    const senderName = process.env.BREVO_SENDER_NAME?.trim() || "FreeEducation";

    if (!senderEmail) {
      throw new Error("BREVO_SENDER_EMAIL must be set when BREVO_API_KEY is configured");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": brevoApiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email }],
        subject,
        htmlContent: message,
      }),
    });

    if (!response.ok) {
      const responseText = await response.text();
      throw new Error(
        `Brevo email API returned ${response.status}${responseText ? `: ${responseText}` : ""}`
      );
    }

    return;
  }

  // Keep SMTP as the local-development fallback. Render Free blocks outbound
  // SMTP ports, so production should configure BREVO_API_KEY instead.
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USERNAME;
  const pass = process.env.SMTP_PASSWORD;
  const fromEmail = process.env.SMTP_FROM_EMAIL || user;

  if (!host || !user || !pass) {
    throw new Error(
      "Configure BREVO_API_KEY and BREVO_SENDER_EMAIL, or set SMTP_HOST, SMTP_USERNAME, and SMTP_PASSWORD"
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
