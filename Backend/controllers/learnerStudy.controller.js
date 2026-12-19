import mongoose from "mongoose";
import Course from "../models/course.model.js";
import LearnerStudy from "../models/learnerStudy.model.js";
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

const getLearnerStudy = async (req, res, next) => {
  try {
    const course = await getAccessibleCourse(req.user, req.params.courseId);
    const study = await LearnerStudy.findOne({ userId: req.user._id, courseId: course._id });
    res.status(200).json({
      success: true,
      notes: study?.notes || [],
      bookmarkedLectureIds: study?.bookmarkedLectureIds || [],
    });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

const saveLearnerNote = async (req, res, next) => {
  try {
    const course = await getAccessibleCourse(req.user, req.params.courseId);
    const { lectureId } = req.params;
    const content = typeof req.body.content === "string" ? req.body.content.trim() : null;
    if (!mongoose.isValidObjectId(lectureId) || !course.lectures.id(lectureId)) {
      return next(new ErrorApp("Lesson not found in this course", 404));
    }
    if (content === null || content.length > 20000) {
      return next(new ErrorApp("Note must be text with at most 20,000 characters", 400));
    }

    const study = await LearnerStudy.findOneAndUpdate(
      { userId: req.user._id, courseId: course._id },
      { $setOnInsert: { userId: req.user._id, courseId: course._id } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    const note = study.notes.find((item) => String(item.lectureId) === String(lectureId));
    if (content) {
      if (note) {
        note.content = content;
        note.updatedAt = new Date();
      } else {
        study.notes.push({ lectureId, content, updatedAt: new Date() });
      }
    } else if (note) {
      note.deleteOne();
    }
    await study.save();
    res.status(200).json({ success: true, notes: study.notes });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

const setLessonBookmark = async (req, res, next) => {
  try {
    const course = await getAccessibleCourse(req.user, req.params.courseId);
    const { lectureId } = req.params;
    const { bookmarked } = req.body;
    if (!mongoose.isValidObjectId(lectureId) || !course.lectures.id(lectureId)) {
      return next(new ErrorApp("Lesson not found in this course", 404));
    }
    if (typeof bookmarked !== "boolean") {
      return next(new ErrorApp("Bookmark state is required", 400));
    }

    const update = bookmarked
      ? { $addToSet: { bookmarkedLectureIds: lectureId } }
      : { $pull: { bookmarkedLectureIds: lectureId } };
    const study = await LearnerStudy.findOneAndUpdate(
      { userId: req.user._id, courseId: course._id },
      { ...update, $setOnInsert: { userId: req.user._id, courseId: course._id } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(200).json({ success: true, bookmarkedLectureIds: study.bookmarkedLectureIds });
  } catch (error) {
    return next(error instanceof ErrorApp ? error : new ErrorApp(error.message, 500));
  }
};

export { getLearnerStudy, saveLearnerNote, setLessonBookmark };
