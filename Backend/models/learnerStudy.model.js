import mongoose from "mongoose";

const learnerStudySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    notes: [
      {
        lectureId: { type: mongoose.Schema.Types.ObjectId, required: true },
        content: { type: String, default: "", maxlength: 20000 },
        updatedAt: { type: Date, default: Date.now },
      },
    ],
    bookmarkedLectureIds: [{ type: mongoose.Schema.Types.ObjectId }],
  },
  { timestamps: true }
);

learnerStudySchema.index({ userId: 1, courseId: 1 }, { unique: true });

export default mongoose.model("LearnerStudy", learnerStudySchema);
