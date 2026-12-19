import express from "express";
import { isLoggedIn, authorizedRoles } from "../middlewares/auth.middlewares.js";
import {
  getAdminInfo,
  getAdminUsers,
  getAdminStatsUsers,
  getLearnerSummaries,
  getPaymentReport,
  getPaymentHistory,
} from "../controllers/admin.controller.js";

const router = express.Router();

// All admin routes require login and admin role
router.use(isLoggedIn, authorizedRoles("admin"));

router.get("/", getAdminInfo);
router.get("/users", getAdminUsers);
router.get("/users/learning-summary", getLearnerSummaries);
router.get("/payments/report", getPaymentReport);
router.get("/payments/history", getPaymentHistory);
router.get("/stats/users", getAdminStatsUsers);

export default router;
