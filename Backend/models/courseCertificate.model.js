import mongoose from "mongoose";

const courseCertificateSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  learnerName: { type: String, required: true },
  courseTitle: { type: String, required: true },
  completionPercentage: { type: Number, required: true },
}, { timestamps: true });

courseCertificateSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export default mongoose.model("CourseCertificate", courseCertificateSchema);
