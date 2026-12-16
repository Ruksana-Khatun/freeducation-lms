import express from "express";
import sendEmail from "../utils/sendEmail.js";
import ErrorApp from "../utils/error.utils.js";

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return next(new ErrorApp("All fields are required", 400));
    }

    const adminEmail = process.env.CONTACT_US_EMAIL || process.env.SMTP_FROM_EMAIL;

    // 1) Send message to admin / site owner
    await sendEmail({
      email: adminEmail,
      subject: `New contact message from ${name}`,
      message: `
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong></p>
        <p>${message}</p>
      `,
    });

    // 2) Send confirmation email to the user so they see it in their inbox
    await sendEmail({
      email,
      subject: "We received your message",
      message: `
        <p>Hi ${name},</p>
        <p>Thank you for contacting us. We have received your message and will get back to you soon.</p>
        <p><strong>Your message:</strong></p>
        <p>${message}</p>
      `,
    });

    res.status(200).json({
      success: true,
      message: "Your message has been sent successfully",
    });
  } catch (e) {
    return next(new ErrorApp(e.message || "Failed to send message", 500));
  }
});

export default router;

