import mongoose from "mongoose";
import Course from "../models/course.model.js";
import CourseProgress from "../models/courseProgress.model.js";
import ErrorApp from "../utils/error.utils.js";

const hasCourseAccess = (user, course) => {
  if (user.role === "admin" || Number(course.price || 0) === 0) return true;
  return (user.enrolledCourses || []).some((enrolledCourseId) =>
    String(enrolledCourseId) === String(course._id)
  );
};

const formatProgress = (progress, course) => {
  const courseLectureIds = new Set(course.lectures.map((lecture) => String(lecture._id)));
  const completedLectureIds = (progress?.completedLectureIds || []).filter((lectureId) =>
    courseLectureIds.has(String(lectureId))
  );
  const totalLessons = course.lectures.length;
  const lastWatchedLectureId = courseLectureIds.has(String(progress?.lastWatchedLectureId))
    ? progress.lastWatchedLectureId
    : null;

  return {
    courseId: course._id,
    lastWatchedLectureId,
    completedLectureIds,
    completedCount: completedLectureIds.length,
    totalLessons,
    percentage: totalLessons
      ? Math.round((completedLectureIds.length / totalLessons) * 100)
      : 0,
    updatedAt: progress?.updatedAt || null,
  };
};

const getMyCourseProgress = async (req, res, next) => {
  try {
    const savedProgress = await CourseProgress.find({ userId: req.user._id })
      .populate({ path: "courseId", select: "title thumbnail price createdBy lectures._id" })
      .sort({ updatedAt: -1 });

    const progress = savedProgress
      .filter((record) => record.courseId && hasCourseAccess(req.user, record.courseId))
      .map((record) => ({
        ...formatProgress(record, record.courseId),
        course: {
          _id: record.courseId._id,
          title: record.courseId.title,
          thumbnail: record.courseId.thumbnail,
          price: record.courseId.price,
          createdBy: record.courseId.createdBy,
          numberOfLectures: record.courseId.lectures.length,
        },
      }));

    res.status(200).json({ success: true, progress });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not load course progress", 500));
  }
};

const getCourseProgress = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    if (!mongoose.isValidObjectId(courseId)) {
      return next(new ErrorApp("Invalid course id", 400));
    }

    const course = await Course.findById(courseId).select("price lectures._id");
    if (!course) return next(new ErrorApp("Course not found", 404));
    if (!hasCourseAccess(req.user, course)) {
      return next(new ErrorApp("You do not have access to this course", 403));
    }

    const savedProgress = await CourseProgress.findOne({
      userId: req.user._id,
      courseId: course._id,
    });

    res.status(200).json({
      success: true,
      progress: formatProgress(savedProgress, course),
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not load course progress", 500));
  }
};

const saveCourseProgress = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { lastWatchedLectureId, completedLectureId, isCompleted } = req.body;
    if (!mongoose.isValidObjectId(courseId)) {
      return next(new ErrorApp("Invalid course id", 400));
    }
    if (!lastWatchedLectureId && !completedLectureId) {
      return next(new ErrorApp("A lesson progress update is required", 400));
    }

    const course = await Course.findById(courseId).select("price lectures._id");
    if (!course) return next(new ErrorApp("Course not found", 404));
    if (!hasCourseAccess(req.user, course)) {
      return next(new ErrorApp("You do not have access to this course", 403));
    }

    const lessonId = completedLectureId || lastWatchedLectureId;
    if (!mongoose.isValidObjectId(lessonId) || !course.lectures.id(lessonId)) {
      return next(new ErrorApp("Lesson not found in this course", 404));
    }
    if (completedLectureId && typeof isCompleted !== "boolean") {
      return next(new ErrorApp("Lesson completion state is required", 400));
    }

    const savedProgress = await CourseProgress.findOneAndUpdate(
      { userId: req.user._id, courseId: course._id },
      { $setOnInsert: { userId: req.user._id, courseId: course._id } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    if (lastWatchedLectureId) {
      savedProgress.lastWatchedLectureId = lastWatchedLectureId;
    }
    if (completedLectureId && isCompleted) {
      if (!savedProgress.completedLectureIds.some((id) => id.equals(completedLectureId))) {
        savedProgress.completedLectureIds.push(completedLectureId);
      }
    } else if (completedLectureId) {
      savedProgress.completedLectureIds = savedProgress.completedLectureIds.filter(
        (id) => !id.equals(completedLectureId)
      );
    }

    await savedProgress.save();

    res.status(200).json({
      success: true,
      progress: formatProgress(savedProgress, course),
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not save course progress", 500));
  }
};

export { getMyCourseProgress, getCourseProgress, saveCourseProgress };
