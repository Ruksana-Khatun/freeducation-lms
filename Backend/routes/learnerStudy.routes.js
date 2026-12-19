import express from "express";
import { isLoggedIn } from "../middlewares/auth.middlewares.js";
import { getLearnerStudy, saveLearnerNote, setLessonBookmark } from "../controllers/learnerStudy.controller.js";

const router = express.Router();
router.use(isLoggedIn);
router.get("/:courseId", getLearnerStudy);
router.put("/:courseId/notes/:lectureId", saveLearnerNote);
router.patch("/:courseId/bookmarks/:lectureId", setLessonBookmark);

export default router;
