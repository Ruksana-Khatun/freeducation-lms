import sendEmail from "../utils/sendEmail.js";
import User from "../models/user.model.js";
import Otp from "../models/otp.model.js";
import ErrorApp from "../utils/error.utils.js";
import path from 'path';
import cloudinary from '../config/cloudinary.config.js';
import fs from 'fs';

import crypto from 'crypto';

// Configure auth cookie behaviour for dev vs production
const isProduction = process.env.NODE_ENV === 'production';
const cookieOptions = {
  maxAge: 7 * 24 * 60 * 60 * 1000,
  httpOnly: true,
  // In development (http://localhost) cookies must NOT be secure,
  // otherwise the browser will never store them and every request
  // to protected routes will look unauthenticated.
  secure: isProduction,
  // Use lax in dev so normal navigation works with cookies.
  // In production with HTTPS you can switch to 'None' if you need
  // cross-site cookies (e.g. different frontend/backend domains).
  sameSite: isProduction ? 'None' : 'Lax',
};


const register = async (req, res, next) => {
    try {
        const { fullName, email, password } = req.body;
        console.log("Request Body:", req.body);

        if (!fullName || !email || !password) {
            return next(new ErrorApp("Please provide all fields", 400));
        }

        // Normalize email once so checks are reliable
        const normalizedEmail = email.trim().toLowerCase();

        const userExists = await User.findOne({ email: normalizedEmail });
        if (userExists) {
            return next(new ErrorApp('Email already exists', 400));
        }

        // Create user with default avatar
        const isAdminEmail = normalizedEmail === "admin@gmail.com"; // or use ENV if you want

        const user = await User.create({
          fullName,
          email: normalizedEmail,
          password,
          avatar: {
            public_id: normalizedEmail,
            secure_url: '',
          },
          role: isAdminEmail ? "admin" : "user",
        });

        if (!user) {
            return next(new ErrorApp('User registration failed, please try again later', 400));
        }

        // Handle file upload if present
        if (req.file) {
            try {
                console.log("Processing file upload:", req.file);
                
                const filePath = path.join(req.file.destination, req.file.filename);
                const normalizedPath = filePath.replace(/\\/g, '/');
                
                console.log("Uploading to Cloudinary:", normalizedPath);

                // Basic upload with minimal options
                const result = await cloudinary.uploader.upload(normalizedPath);
                console.log("Uploaded =>", result);
                console.log("Cloudinary upload result:", result);

                if (result) {
                    user.avatar.public_id = result.public_id;
                    user.avatar.secure_url = result.secure_url;
                    
                    // Delete the local file
                    fs.unlinkSync(normalizedPath);
                    console.log("Local file deleted successfully");
                    try {
                      await user.save();
                      console.log("User saved with updated avatar:", user);
                  } catch (error) {
                      console.error("Error saving user:", error);  // Log any errors during save
                  }
                  
                }
            } catch (uploadError) {
                console.error("Cloudinary Upload Error:", uploadError);
                // Continue with default avatar
            }
        }
        user.password = undefined;
        const token = await user.generateJWTToken();
        res.cookie('token', token, cookieOptions);

        res.status(201).json({
          success: true,
          message: 'User registered successfully',
          user,
          token,
        });
    } catch (error) {
        console.error("Registration error:", error);
        return next(new ErrorApp(error.message || 'Registration failed', 500));
    }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(new ErrorApp('All fields are required', 400));
    }
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(new ErrorApp('Email or password does not match', 400));
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new ErrorApp('Email or password does not match', 400));
    }
    const token = await user.generateJWTToken();
    user.password = undefined;
    res.cookie('token', token, cookieOptions);
    res.status(200).json({
      success: true,
      message: 'User logged in successfully',
      user,
      token,
    });
  } catch (e) {
    if (typeof next === 'function') {
      return next(new ErrorApp(e.message, 500));
    }
    res.status(500).json({ success: false, message: e.message || 'Login failed' });
  }
};

const logout = (req,res)=>{
    res.cookie('token', null, {
      ...cookieOptions,
      maxAge: 0,
    });
    res.status(200).json({
      success:true,
      message:'User logged out successfully'
    })
    }

const getProfile = async(req,res,next)=>{
  try{
    const userId=req.user.id;
  const user=await User.findById(userId).select('-password')
  if (!user) {
    return next(new ErrorApp("User not found", 404));  
  }


  res.status(200).json({
    success:true,
    message:'User details',
    user
  })
  }catch(e){
    return next(new ErrorApp('fail to fetched to profile details',500))

  }
  
}
const forgotPassword = async (req, res, next) => {
  const { email } = req.body;
  
  if (!email) {
    return next(new ErrorApp('Email is required', 400));
  }

  const user = await User.findOne({ email });
  if (!user) {
    return next(new ErrorApp('User not registered', 404));
  }

 const resetToken = await user.generatePasswordResetToken(); 
  await user.save();
  console.log("Raw reset token sent to user:", resetToken);
  const resetPasswordURL = `${process.env.FRONTEND_URL}/password-reset/${resetToken}`;
    console.log("Reset Password URL:", resetPasswordURL);
    
  try {
    await sendEmail({
      email,
      subject: 'Password reset link',
      message: `Your password reset link is : ${resetPasswordURL}`
    });

    res.status(200).json({
      success: true,
      message: `Reset password token has been sent to ${email} successfully`,
    });
  } catch (e) {
    user.forgotPasswordToken = undefined;
    user.forgotPasswordExpiryDate = undefined;
    await user.save();
    console.error('Error sending email:', e);
    return next(new ErrorApp('Email could not be sent', 500));
  }
};

const resetPassword =async (req, res,next) => {
  console.log("🔥 Hit resetPassword route");
  const {resetToken } = req.params;
  const { password } = req.body;
    console.log("Received token:", resetToken);
  console.log("Received password:", password);
    if (!resetToken || !password) {
      return res.status(400).json({ message: "Token and password are required" });
    }
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");
console.log("🔐 Hashed token from request:", hashedToken);

    const user = await User.findOne({
      forgotPasswordToken: hashedToken,
      forgotPasswordExpiryDate: { $gt: Date.now() },
    });
    
  if (!user) {
      
    return next(new ErrorApp('Token is invalid or has expired please try again', 400));
  }
  console.log("Hashed token saved in DB:", user.forgotPasswordToken);
  user.password = password;
  user.forgotPasswordToken = undefined;
  user.forgotPasswordExpiryDate = undefined;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password reset successfully',
  });

}

const buildOtpEmailHtml = ({ recipientName, otpCode, purpose }) => {
  const actionLabel =
    purpose === "signup" ? "Verify your account" : "Log in to your account";

  return `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; background: #0d1117; color: #ffffff; border-radius: 12px;">
      <h2 style="margin-top: 0; color: #3b82f6;">${actionLabel}</h2>
      <p>Hi ${recipientName || "there"},</p>
      <p>Use the 6-digit verification code below. It expires in <strong>5 minutes</strong>.</p>
      <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 16px; background: #161b22; border-radius: 8px; margin: 20px 0;">
        ${otpCode}
      </div>
      <p style="font-size: 12px; color: #9ca3af;">If you did not request this code, you can safely ignore this email.</p>
    </div>
  `;
};

const createAndSendOtp = async ({ email, purpose, recipientName }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const otpCode = crypto.randomInt(100000, 1000000).toString();
  const otpHash = crypto.createHash("sha256").update(otpCode).digest("hex");

  await Otp.deleteMany({ email: normalizedEmail, purpose });
  await Otp.create({
    email: normalizedEmail,
    otpHash,
    purpose,
  });

  await sendEmail({
    email: normalizedEmail,
    subject: `${otpCode} is your verification code`,
    message: buildOtpEmailHtml({ recipientName, otpCode, purpose }),
  });
};

const verifyStoredOtp = async ({ email, otpCode, purpose }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const otpHash = crypto
    .createHash("sha256")
    .update(String(otpCode).trim())
    .digest("hex");

  const otpRecord = await Otp.findOne({
    email: normalizedEmail,
    purpose,
    otpHash,
  });
  if (!otpRecord) {
    return false;
  }

  await Otp.deleteMany({ email: normalizedEmail, purpose });
  return true;
};

const sendSignupOtp = async (req, res, next) => {
  try {
    const { fullName, email } = req.body;
    if (!fullName || !email) {
      return next(new ErrorApp("Name and email are required", 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return next(new ErrorApp("Email already exists", 400));
    }

    await createAndSendOtp({
      email: normalizedEmail,
      purpose: "signup",
      recipientName: fullName.trim(),
    });

    res.status(200).json({
      success: true,
      message: "Verification code sent to your email",
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "Failed to send verification code", 500));
  }
};

const verifySignupOtp = async (req, res, next) => {
  try {
    const { fullName, email, password, otp, country, state, legalName, address, phone } = req.body;
    if (!fullName || !email || !password || !otp) {
      return next(new ErrorApp("All required fields and verification code must be provided", 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return next(new ErrorApp("Email already exists", 400));
    }

    const hasValidOtp = await verifyStoredOtp({
      email: normalizedEmail,
      otpCode: otp,
      purpose: "signup",
    });
    if (!hasValidOtp) {
      return next(new ErrorApp("Invalid or expired verification code", 400));
    }

    const isAdminEmail = normalizedEmail === "admin@gmail.com";
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      country: country || "India",
      state: state || "",
      legalName: legalName || "",
      address: address || "",
      phone: phone || "",
      avatar: {
        public_id: normalizedEmail,
        secure_url: "",
      },
      role: isAdminEmail ? "admin" : "user",
    });

    user.password = undefined;
    const token = await user.generateJWTToken();
    res.cookie("token", token, cookieOptions);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      user,
      token,
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "Account verification failed", 500));
  }
};

const sendLoginOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return next(new ErrorApp("Email is required", 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return next(new ErrorApp("No account found with this email", 404));
    }

    await createAndSendOtp({
      email: normalizedEmail,
      purpose: "login",
      recipientName: user.fullName,
    });

    res.status(200).json({
      success: true,
      message: "Login code sent to your email",
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "Failed to send login code", 500));
  }
};

const verifyLoginOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return next(new ErrorApp("Email and verification code are required", 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return next(new ErrorApp("No account found with this email", 404));
    }

    const hasValidOtp = await verifyStoredOtp({
      email: normalizedEmail,
      otpCode: otp,
      purpose: "login",
    });
    if (!hasValidOtp) {
      return next(new ErrorApp("Invalid or expired verification code", 400));
    }

    user.password = undefined;
    const token = await user.generateJWTToken();
    res.cookie("token", token, cookieOptions);

    res.status(200).json({
      success: true,
      message: "User logged in successfully",
      user,
      token,
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "OTP login failed", 500));
  }
};

export{
    register,
    login,
    logout,
    getProfile,
    forgotPassword,
    resetPassword,
    sendSignupOtp,
    verifySignupOtp,
    sendLoginOtp,
    verifyLoginOtp
}