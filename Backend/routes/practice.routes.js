import express from "express";
import { authorizedRoles, isLoggedIn } from "../middlewares/auth.middlewares.js";
import {
  createLessonDiscussion,
  createQuiz,
  getLessonDiscussions,
  getLectureQuizzes,
  getMyQuizAttempts,
  moderateDiscussion,
  replyToDiscussion,
  submitQuizAttempt,
  updateQuiz,
} from "../controllers/practice.controller.js";

const router = express.Router();
router.use(isLoggedIn);
router.get("/:courseId/lessons/:lectureId/quizzes", getLectureQuizzes);
router.post("/:courseId/lessons/:lectureId/quizzes", authorizedRoles("admin"), createQuiz);
router.put("/quizzes/:quizId", authorizedRoles("admin"), updateQuiz);
router.get("/quizzes/:quizId/attempts/me", getMyQuizAttempts);
router.post("/quizzes/:quizId/attempts", submitQuizAttempt);
router.get("/:courseId/lessons/:lectureId/discussions", getLessonDiscussions);
router.post("/:courseId/lessons/:lectureId/discussions", createLessonDiscussion);
router.post("/discussions/:discussionId/replies", replyToDiscussion);
router.patch("/discussions/:discussionId/moderation", authorizedRoles("admin"), moderateDiscussion);

export default router;
