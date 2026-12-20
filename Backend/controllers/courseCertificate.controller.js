import mongoose from "mongoose";
import Course from "../models/course.model.js";
import CourseProgress from "../models/courseProgress.model.js";
import CourseCertificate from "../models/courseCertificate.model.js";
import ErrorApp from "../utils/error.utils.js";
import { getCompletion } from "../utils/courseCompletion.js";

export const getMyCertificates = async (req, res, next) => {
  try {
    const certificates = await CourseCertificate.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, certificates });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not load certificates", 500));
  }
};

export const getAdminCertificates = async (req, res, next) => {
  try {
    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
    const pageSize = 10;
    const search = String(req.query.search || "").trim().slice(0, 100);
    const filter = {};
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { learnerName: { $regex: escaped, $options: "i" } },
        { courseTitle: { $regex: escaped, $options: "i" } },
      ];
    }
    const [count, certificates] = await Promise.all([
      CourseCertificate.countDocuments(filter),
      CourseCertificate.find(filter).sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * pageSize).limit(pageSize).lean(),
    ]);
    res.json({ success: true, certificates, count, pageCount: Math.max(1, Math.ceil(count / pageSize)) });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not load certificates", 500));
  }
};

export const getCertificateStatus = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    if (!mongoose.isValidObjectId(courseId)) return next(new ErrorApp("Invalid course id", 400));
    const course = await Course.findById(courseId).select("title lectures._id certificateCompletionPercentage");
    if (!course) return next(new ErrorApp("Course not found", 404));
    const progress = await CourseProgress.findOne({ userId: req.user._id, courseId });
    const certificate = await CourseCertificate.findOne({ userId: req.user._id, courseId });
    res.json({ success: true, ...getCompletion(course, progress), certificate });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not load certificate status", 500));
  }
};

export const issueCertificate = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    if (!mongoose.isValidObjectId(courseId)) return next(new ErrorApp("Invalid course id", 400));
    const course = await Course.findById(courseId).select("title lectures._id certificateCompletionPercentage");
    if (!course) return next(new ErrorApp("Course not found", 404));
    const existing = await CourseCertificate.findOne({ userId: req.user._id, courseId });
    if (existing) return res.json({ success: true, certificate: existing });
    const progress = await CourseProgress.findOne({ userId: req.user._id, courseId });
    const completion = getCompletion(course, progress);
    if (!completion.eligible) return next(new ErrorApp("Complete the required lessons first", 400));

    const certificate = await CourseCertificate.findOneAndUpdate(
      { userId: req.user._id, courseId },
      { $setOnInsert: {
        learnerName: req.user.fullName,
        courseTitle: course.title,
        completionPercentage: completion.percentage,
      } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json({ success: true, certificate });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not issue certificate", 500));
  }
};

export const updateCertificateRule = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { requiredPercentage } = req.body;
    if (!mongoose.isValidObjectId(courseId)) return next(new ErrorApp("Invalid course id", 400));
    if (!Number.isInteger(requiredPercentage) || requiredPercentage < 1 || requiredPercentage > 100) {
      return next(new ErrorApp("Completion requirement must be an integer from 1 to 100", 400));
    }
    const course = await Course.findByIdAndUpdate(
      courseId, { certificateCompletionPercentage: requiredPercentage }, { new: true }
    ).select("certificateCompletionPercentage");
    if (!course) return next(new ErrorApp("Course not found", 404));
    res.json({ success: true, requiredPercentage: course.certificateCompletionPercentage });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not update certificate rule", 500));
  }
};

export const getAdminLearningProgress = async (req, res, next) => {
  try {
    const courses = await Course.find().select("title lectures._id certificateCompletionPercentage").lean();
    const [records, certificateCounts, recentCertificates] = await Promise.all([
      CourseProgress.find().select("courseId completedLectureIds").lean(),
      CourseCertificate.aggregate([{ $group: { _id: "$courseId", count: { $sum: 1 } } }]),
      CourseCertificate.find().select("learnerName courseTitle completionPercentage createdAt")
        .sort({ createdAt: -1 }).limit(20).lean(),
    ]);
    const issuedByCourse = new Map(certificateCounts.map((entry) => [String(entry._id), entry.count]));
    const summaries = courses.map((course) => {
      const courseRecords = records.filter((record) => String(record.courseId) === String(course._id));
      const completions = courseRecords.map((record) => getCompletion(course, record));
      const totalPercentage = completions.reduce((sum, completion) => sum + completion.percentage, 0);
      return {
        courseId: course._id,
        title: course.title,
        requiredPercentage: course.certificateCompletionPercentage ?? 100,
        totalLessons: (course.lectures || []).length,
        activeLearners: completions.length,
        eligibleLearners: completions.filter((completion) => completion.eligible).length,
        completedLearners: completions.filter((completion) => completion.totalLessons > 0 && completion.percentage === 100).length,
        issuedCertificates: issuedByCourse.get(String(course._id)) || 0,
        averageProgress: completions.length ? Math.round(totalPercentage / completions.length) : 0,
      };
    });
    res.json({
      success: true, courses: summaries, recentCertificates,
      issuedCount: certificateCounts.reduce((sum, entry) => sum + entry.count, 0),
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not load learning summaries", 500));
  }
};
