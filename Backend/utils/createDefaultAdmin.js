// Backend/utils/createDefaultAdmin.js
import User from "../models/user.model.js";

export const createDefaultAdmin = async () => {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured in production.");
    }
    return;
  }

  if (process.env.NODE_ENV === "production" && adminPassword.length < 12) {
    throw new Error("ADMIN_PASSWORD must contain at least 12 characters in production.");
  }

  let user = await User.findOne({ email: adminEmail });

  if (!user) {
    // pre-save hook in user.model will hash the password
    await User.create({
      fullName: "Admin",
      email: adminEmail,
      password: adminPassword,
      role: "admin",
    });

  } else if (user.role !== "admin") {
    throw new Error(
      "ADMIN_EMAIL belongs to a non-admin account. Promote the intended account manually before startup."
    );
  }
};
