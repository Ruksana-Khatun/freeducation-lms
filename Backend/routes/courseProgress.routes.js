import express from "express";
import { isLoggedIn } from "../middlewares/auth.middlewares.js";
import {
  getCourseProgress,
  getMyCourseProgress,
  saveCourseProgress,
} from "../controllers/courseProgress.controller.js";

const router = express.Router();

router.use(isLoggedIn);
router.get("/", getMyCourseProgress);
router.get("/:courseId", getCourseProgress);
router.patch("/:courseId", saveCourseProgress);

export default router;
