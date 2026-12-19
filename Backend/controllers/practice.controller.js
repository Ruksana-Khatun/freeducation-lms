import mongoose from "mongoose";
import Course from "../models/course.model.js";
import { LessonDiscussion, Quiz, QuizAttempt } from "../models/practice.model.js";
import ErrorApp from "../utils/error.utils.js";

const getAccessibleCourse = async (user, courseId) => {
  if (!mongoose.isValidObjectId(courseId)) throw new ErrorApp("Invalid course id", 400);
  const course = await Course.findById(courseId);
  if (!course) throw new ErrorApp("Course not found", 404);
  const isEnrolled = (user.enrolledCourses || []).some(
    (enrolledId) => String(enrolledId) === String(course._id)
  );
  if (user.role !== "admin" && Number(course.price || 0) > 0 && !isEnrolled) {
    throw new ErrorApp("You do not have access to this course", 403);
  }
  return course;
};

const getLectureFromCourse = (course, lectureId) => {
  if (!mongoose.isValidObjectId(lectureId)) throw new ErrorApp("Invalid lesson id", 400);
  const lecture = course.lectures.id(lectureId);
  if (!lecture) throw new ErrorApp("Lesson not found in this course", 404);
  return lecture;
};

const getLectureQuizzes = async (req, res, next) => {
  try {
    const course = await getAccessibleCourse(req.user, req.params.courseId);
    getLectureFromCourse(course, req.params.lectureId);
    const quizzes = await Quiz.find({ courseId: course._id, lectureId: req.params.lectureId })
      .select("title questions.prompt questions.options createdAt")
      .sort({ createdAt: 1 });
    res.status(200).json({ success: true, quizzes });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

const createQuiz = async (req, res, next) => {
  try {
    const course = await getAccessibleCourse(req.user, req.params.courseId);
    getLectureFromCourse(course, req.params.lectureId);
    const { title, questions } = req.body;
    if (!title?.trim() || !Array.isArray(questions) || questions.length === 0) {
      return next(new ErrorApp("Quiz title and at least one question are required", 400));
    }
    for (const question of questions) {
      if (
        !question.prompt?.trim() ||
        !Array.isArray(question.options) ||
        question.options.length < 2 ||
        question.options.length > 6 ||
        question.options.some((option) => !String(option).trim()) ||
        !Number.isInteger(question.correctOption) ||
        question.correctOption < 0 ||
        question.correctOption >= question.options.length
      ) {
        return next(new ErrorApp("Each question needs a prompt, 2-6 options, and a valid answer", 400));
      }
    }

    const quiz = await Quiz.create({
      courseId: course._id,
      lectureId: req.params.lectureId,
      title: title.trim(),
      questions,
      createdBy: req.user._id,
    });
    res.status(201).json({
      success: true,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        questions: quiz.questions.map((question) => ({ prompt: question.prompt, options: question.options })),
      },
    });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

const submitQuizAttempt = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return next(new ErrorApp("Quiz not found", 404));
    await getAccessibleCourse(req.user, quiz.courseId);
    const answers = req.body.answers;
    if (
      !Array.isArray(answers) ||
      answers.length !== quiz.questions.length ||
      answers.some((answer, index) => !Number.isInteger(answer) || answer < 0 || answer >= quiz.questions[index].options.length)
    ) {
      return next(new ErrorApp("Answer every question before submitting", 400));
    }

    const feedback = quiz.questions.map((question, index) => ({
      correct: answers[index] === question.correctOption,
      explanation: question.explanation || "",
    }));
    const score = feedback.filter((answer) => answer.correct).length;
    const attempt = await QuizAttempt.create({
      quizId: quiz._id,
      userId: req.user._id,
      answers,
      score,
      total: quiz.questions.length,
      feedback,
    });
    res.status(201).json({ success: true, attempt });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

const getMyQuizAttempts = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return next(new ErrorApp("Quiz not found", 404));
    await getAccessibleCourse(req.user, quiz.courseId);
    const attempts = await QuizAttempt.find({ quizId: quiz._id, userId: req.user._id })
      .select("score total feedback createdAt")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, attempts });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

const getLessonDiscussions = async (req, res, next) => {
  try {
    const course = await getAccessibleCourse(req.user, req.params.courseId);
    getLectureFromCourse(course, req.params.lectureId);
    const sortOrder = req.query.sort === "oldest" ? 1 : -1;
    const filter = { courseId: course._id, lectureId: req.params.lectureId };
    if (req.user.role !== "admin") filter.status = "visible";
    const discussions = await LessonDiscussion.find(filter)
      .populate("userId", "fullName")
      .populate("replies.userId", "fullName")
      .sort({ createdAt: sortOrder });
    res.status(200).json({ success: true, discussions });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

const createLessonDiscussion = async (req, res, next) => {
  try {
    const course = await getAccessibleCourse(req.user, req.params.courseId);
    getLectureFromCourse(course, req.params.lectureId);
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (!text || text.length > 5000) return next(new ErrorApp("Question must be between 1 and 5,000 characters", 400));
    const discussion = await LessonDiscussion.create({
      courseId: course._id,
      lectureId: req.params.lectureId,
      userId: req.user._id,
      text,
    });
    await discussion.populate("userId", "fullName");
    res.status(201).json({ success: true, discussion });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

const replyToDiscussion = async (req, res, next) => {
  try {
    const discussion = await LessonDiscussion.findById(req.params.discussionId);
    if (!discussion || (discussion.status === "hidden" && req.user.role !== "admin")) {
      return next(new ErrorApp("Discussion not found", 404));
    }
    await getAccessibleCourse(req.user, discussion.courseId);
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (!text || text.length > 5000) return next(new ErrorApp("Reply must be between 1 and 5,000 characters", 400));
    discussion.replies.push({ userId: req.user._id, text });
    await discussion.save();
    await discussion.populate("userId", "fullName");
    await discussion.populate("replies.userId", "fullName");
    res.status(201).json({ success: true, discussion });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

const moderateDiscussion = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["visible", "hidden"].includes(status)) {
      return next(new ErrorApp("Moderation status must be visible or hidden", 400));
    }
    const discussion = await LessonDiscussion.findByIdAndUpdate(
      req.params.discussionId,
      { status },
      { new: true, runValidators: true }
    );
    if (!discussion) return next(new ErrorApp("Discussion not found", 404));
    await discussion.populate("userId", "fullName");
    await discussion.populate("replies.userId", "fullName");
    res.status(200).json({ success: true, discussion });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not moderate discussion", 500));
  }
};

export {
  createLessonDiscussion,
  createQuiz,
  getLessonDiscussions,
  getLectureQuizzes,
  getMyQuizAttempts,
  moderateDiscussion,
  replyToDiscussion,
  submitQuizAttempt,
};
