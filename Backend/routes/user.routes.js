// File: routes/user.routes.js
import express from 'express';
import { isLoggedIn } from '../middlewares/auth.middlewares.js';
import {
  login,
  register,
  logout,
  getProfile,
  forgotPassword,
  resetPassword,
  sendSignupOtp,
  verifySignupOtp,
  sendLoginOtp,
  verifyLoginOtp,
} from '../controllers/user.controller.js'; 
import upload from '../middlewares/multer.middleware.js';
import { v2 as cloudinary } from 'cloudinary';
import {
  loginRateLimit,
  otpSendRateLimit,
  otpVerifyRateLimit,
  passwordResetRateLimit,
  registerRateLimit,
} from '../middlewares/rateLimit.middleware.js';

const router = express.Router(); 

// Test route for Cloudinary
router.get('/test-cloudinary', async (req, res) => {
    try {
        const result = await cloudinary.api.ping();
        res.json({ success: true, message: 'Cloudinary connection successful', result });
    } catch (error) {
        console.error('Cloudinary test error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Cloudinary connection failed',
            error: error.message 
        });
    }
});

router.get('/ logout', logout); // handle malformed path with space (e.g. %20)
router.post('/register', registerRateLimit, upload.single("avatar"), register);
router.post('/login', loginRateLimit, login)
router.post('/send-otp', otpSendRateLimit, sendSignupOtp);
router.post('/verify-otp', otpVerifyRateLimit, verifySignupOtp);
router.post('/login-otp/send', otpSendRateLimit, sendLoginOtp);
router.post('/login-otp/verify', otpVerifyRateLimit, verifyLoginOtp);
router.get('/logout', logout);
router.post('/logout', logout);
router.get('/me', isLoggedIn,getProfile)
router.post('/reset', passwordResetRateLimit, forgotPassword)
router.post('/reset/:resetToken', passwordResetRateLimit, resetPassword)

export default router;
