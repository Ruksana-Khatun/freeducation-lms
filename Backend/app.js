import { config } from 'dotenv';
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { errorMiddleware } from "./middlewares/error.Middleware.js";
import userRoutes from './routes/user.routes.js';
import adminRoutes from './routes/admin.routes.js';
import courseRoutes from './routes/course.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import contactRoutes from './routes/contact.routes.js';
import telegramRoutes from './routes/telegram.routes.js';
import courseProgressRoutes from './routes/courseProgress.routes.js';
import learnerStudyRoutes from './routes/learnerStudy.routes.js';
import practiceRoutes from './routes/practice.routes.js';
import courseCertificateRoutes from './routes/courseCertificate.routes.js';
import upload from "./middlewares/multer.middleware.js";
import { login, register } from "./controllers/user.controller.js";
import {
  loginRateLimit,
  registerRateLimit,
} from "./middlewares/rateLimit.middleware.js";

config();
const app = express();
const isProduction = process.env.NODE_ENV === "production";
const configuredOrigins = [
  process.env.FRONTEND_URL,
  ...(process.env.CORS_ORIGINS || "").split(","),
]
  .map((value) => value?.trim())
  .filter(Boolean)
  .map((value) => {
    try {
      const url = new URL(value);
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        throw new Error("Only HTTP(S) frontend origins are supported.");
      }
      return url.origin;
    } catch {
      if (isProduction) {
        throw new Error(`Invalid frontend origin configured for CORS: ${value}`);
      }
      return null;
    }
  })
  .filter(Boolean);

if (isProduction && configuredOrigins.length === 0) {
  throw new Error("Set FRONTEND_URL or CORS_ORIGINS before starting the production API.");
}

const allowedOrigins = new Set(configuredOrigins);
if (!isProduction) {
  [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
  ].forEach((origin) => allowedOrigins.add(origin));
}

if (isProduction) {
  morgan.token("safe-url", (req) =>
    req.path.replace(/(\/reset\/)[^/]+$/, "$1[redacted]")
  );
}

if (isProduction) app.set("trust proxy", 1);

// middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
// Reject unknown browser origins before route handlers run. CORS headers alone
// do not prevent simple cross-origin requests from reaching the API.
app.use((req, res, next) => {
  const origin = req.get("Origin");
  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ success: false, message: "Origin is not allowed" });
  }
  return next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, !origin || allowedOrigins.has(origin));
    },
    credentials: true,
  })
);
app.use(cookieParser());
app.use(morgan(isProduction
  ? ":method :safe-url :status :res[content-length] - :response-time ms"
  : "dev", {
  skip: (req) => isProduction && ["/", "/api", "/api/v1"].includes(req.path),
}));

// Health / status
app.get("/", (req, res) => {
  res.send("Course enrolment API – use /api for status.");
});
app.get("/api", (req, res) => {
  res.send("API is running...");
});
app.get("/api/v1", (req, res) => {
  res.send("API v1 is running...");
});

// Auth routes at /api/auth/* (explicit so they always match)
app.post("/api/auth/login", loginRateLimit, login);
app.post("/api/auth/register", registerRateLimit, upload.single("avatar"), register);

// Fix malformed logout path (e.g. /user/%20logout -> /user/logout)
app.use((req, res, next) => {
  if (req.url && req.url.includes('%20logout')) {
    req.url = req.url.replace(/%20logout/g, 'logout');
  }
  next();
});

// User routes at /api/v1/user and /api/auth (rest of auth: logout, me, reset, etc.)
app.use("/api/v1/user", userRoutes);
app.use("/api/auth", userRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);
app.use("/api/v1/admin", adminRoutes);

// Course routes
app.use("/api/v1/course", courseRoutes);
app.use("/api/v1/progress", courseProgressRoutes);
app.use("/api/v1/certificates", courseCertificateRoutes);
app.use("/api/v1/study", learnerStudyRoutes);
app.use("/api/v1/practice", practiceRoutes);

// Payment routes (mount under both /payment and /payments for frontend compatibility)
app.use("/api/v1/payment", paymentRoutes);
app.use("/api/v1/payments", paymentRoutes);

// Contact route
app.use("/api/v1/contact", contactRoutes);

// Telegram streaming route
app.use("/api/v1/telegram", telegramRoutes);

// 404 catch-all (must be after all other routes)
app.all("/*", (req, res) => {
  res.status(404).send('Oops!! 404 Page Not Found');
});
app.use(errorMiddleware);

export default app;

