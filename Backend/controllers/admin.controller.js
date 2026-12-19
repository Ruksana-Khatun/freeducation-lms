import ErrorApp from "../utils/error.utils.js";
import User from "../models/user.model.js";
import payment from "../models/payment.model.js";
import Course from "../models/course.model.js";
import CourseProgress from "../models/courseProgress.model.js";
import CourseCertificate from "../models/courseCertificate.model.js";

export const getPaymentReport = async (req, res, next) => {
  try {
    const receivedStatuses = ["paid", "active"];
    const year = new Date().getUTCFullYear();
    const startOfYear = new Date(Date.UTC(year, 0, 1));
    const endOfYear = new Date(Date.UTC(year + 1, 0, 1));
    const [paymentCount, receivedSummary, monthlySummary] = await Promise.all([
      payment.countDocuments(),
      payment.aggregate([
        { $match: { status: { $in: receivedStatuses } } },
        { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$amount" } } },
      ]),
      payment.aggregate([
        { $match: { status: { $in: receivedStatuses }, createdAt: { $gte: startOfYear, $lt: endOfYear } } },
        { $group: { _id: { $month: "$createdAt" }, amount: { $sum: "$amount" } } },
      ]),
    ]);
    const monthlyRevenue = Array(12).fill(0);
    for (const month of monthlySummary) monthlyRevenue[month._id - 1] = month.amount / 100;
    res.status(200).json({
      success: true, paymentCount, receivedCount: receivedSummary[0]?.count || 0,
      revenue: (receivedSummary[0]?.amount || 0) / 100, monthlyRevenue, year,
    });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not load payment report", 500));
  }
};

export const getPaymentHistory = async (req, res, next) => {
  try {
    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
    const filter = {};
    if (["paid", "active", "created", "failed", "cancelled"].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    if (["one-time", "subscription"].includes(req.query.type)) filter.type = req.query.type;
    const search = String(req.query.search || "").trim().slice(0, 100);
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const matchingUsers = await User.find({
        $or: [{ fullName: { $regex: escaped, $options: "i" } }, { email: { $regex: escaped, $options: "i" } }],
      }).select("_id").lean();
      filter.userId = { $in: matchingUsers.map((user) => user._id) };
    }
    const pageSize = 10;
    const [count, records] = await Promise.all([
      payment.countDocuments(filter),
      payment.find(filter).select("userId type amount status createdAt")
        .populate("userId", "fullName email").sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * pageSize).limit(pageSize).lean(),
    ]);
    res.status(200).json({ success: true, records, count, pageCount: Math.max(1, Math.ceil(count / pageSize)) });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not load payment history", 500));
  }
};

export const getLearnerSummaries = async (req, res, next) => {
  try {
    const users = await User.find()
      .select("fullName email role createdAt enrolledCourses")
      .sort({ createdAt: -1 })
      .lean();
    const [courses, progressRecords, certificates] = await Promise.all([
      Course.find().select("title lectures._id").lean(),
      CourseProgress.find().select("userId courseId completedLectureIds").lean(),
      CourseCertificate.find().select("userId courseId").lean(),
    ]);
    const courseById = new Map(courses.map((course) => [String(course._id), course]));
    const progressByUser = new Map();
    const certificatesByUser = new Map();
    for (const record of progressRecords) {
      const userId = String(record.userId);
      if (!progressByUser.has(userId)) progressByUser.set(userId, new Map());
      progressByUser.get(userId).set(String(record.courseId), record);
    }
    for (const certificate of certificates) {
      const userId = String(certificate.userId);
      if (!certificatesByUser.has(userId)) certificatesByUser.set(userId, new Set());
      certificatesByUser.get(userId).add(String(certificate.courseId));
    }
    const learners = users.map((user) => {
      const userId = String(user._id);
      const progress = progressByUser.get(userId) || new Map();
      const earnedCertificates = certificatesByUser.get(userId) || new Set();
      const courseIds = new Set((user.enrolledCourses || []).map(String));
      for (const courseId of progress.keys()) courseIds.add(courseId);
      const learning = [];
      for (const courseId of courseIds) {
        const course = courseById.get(courseId);
        if (!course) continue;
        const totalLessons = course.lectures?.length || 0;
        const completedIds = new Set((progress.get(courseId)?.completedLectureIds || []).map(String));
        const completedLessons = (course.lectures || []).filter(
          (lecture) => completedIds.has(String(lecture._id))
        ).length;
        learning.push({
          courseId, title: course.title, totalLessons, completedLessons,
          percentage: totalLessons ? Math.round(completedLessons / totalLessons * 100) : 0,
          certificateEarned: earnedCertificates.has(courseId),
        });
      }
      return {
        _id: userId, fullName: user.fullName, email: user.email, role: user.role,
        joinedAt: user.createdAt, courses: learning,
        completedCourses: learning.filter((course) => course.totalLessons > 0 && course.completedLessons === course.totalLessons).length,
        completedLessons: learning.reduce((sum, course) => sum + course.completedLessons, 0),
        certificateCount: earnedCertificates.size,
      };
    });
    res.status(200).json({ success: true, learners });
  } catch (error) {
    return next(new ErrorApp(error.message || "Could not load learner summaries", 500));
  }
};


export const getAdminInfo = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Admin area",
      links: { users: "/api/admin/users", stats: "/api/admin/stats/users" },
    });
  } catch (e) {
    return next(new ErrorApp(e.message, 500));
  }
};


export const getAdminUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select("-password -forgotPasswordToken -forgotPasswordExpiryDate")
      .sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      message: "Users list",
      users,
      count: users.length,
    });
  } catch (e) {
    return next(new ErrorApp(e.message || "Failed to fetch users", 500));
  }
};

/**
 * GET /api/admin/stats/users (or /api/v1/admin/stats/users)
 * Returns allUsersCount and subscribedUsersCount for admin dashboard
 */
export const getAdminStatsUsers = async (req, res, next) => {
  try {
    const allUsersCount = await User.countDocuments();
    const subscribedUserIds = await payment.distinct("userId");
    const subscribedUsersCount = subscribedUserIds.length;
    res.status(200).json({
      success: true,
      message: "Stats fetched",
      allUsersCount,
      subscribedUsersCount,
    });
  } catch (e) {
    return next(new ErrorApp(e.message || "Failed to fetch stats", 500));
  }
};
