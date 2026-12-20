import express from "express";
import { isLoggedIn, authorizedRoles } from "../middlewares/auth.middlewares.js";
import {
  getCertificateStatus,
  getMyCertificates,
  issueCertificate,
  updateCertificateRule,
  getAdminLearningProgress,
  getAdminCertificates,
} from "../controllers/courseCertificate.controller.js";

const router = express.Router();
router.use(isLoggedIn);
router.get("/mine", getMyCertificates);
router.get("/admin/progress", authorizedRoles("admin"), getAdminLearningProgress);
router.get("/admin/issued", authorizedRoles("admin"), getAdminCertificates);
router.patch("/admin/:courseId", authorizedRoles("admin"), updateCertificateRule);
router.get("/:courseId", getCertificateStatus);
router.post("/:courseId", issueCertificate);

export default router;
