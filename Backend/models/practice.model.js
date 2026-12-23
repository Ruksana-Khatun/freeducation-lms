import mongoose from "mongoose";

const quizQuestionSchema = new mongoose.Schema({
  prompt: { type: String, required: true, trim: true, maxlength: 2000 },
  options: {
    type: [{ type: String, required: true, trim: true, maxlength: 500 }],
    validate: (options) => options.length >= 2 && options.length <= 6,
  },
  correctOption: { type: Number, required: true, min: 0 },
  explanation: { type: String, default: "", trim: true, maxlength: 2000 },
});

const quizSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    lectureId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    questions: { type: [quizQuestionSchema], validate: (questions) => questions.length > 0 },
    maxAttempts: { type: Number, min: 0, max: 100, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

const quizAttemptSchema = new mongoose.Schema(
  {
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    answers: [{ type: Number, required: true }],
    score: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 1 },
    feedback: [{ correct: Boolean, explanation: String }],
  },
  { timestamps: true }
);

quizAttemptSchema.index({ quizId: 1, userId: 1, createdAt: -1 });

const discussionReplySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, required: true, trim: true, maxlength: 5000 },
}, { timestamps: true });

const lessonDiscussionSchema = new mongoose.Schema(
  {
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    lectureId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 5000 },
    replies: [discussionReplySchema],
    status: { type: String, enum: ["visible", "hidden"], default: "visible", index: true },
  },
  { timestamps: true }
);

export const Quiz = mongoose.model("Quiz", quizSchema);
export const QuizAttempt = mongoose.model("QuizAttempt", quizAttemptSchema);
export const LessonDiscussion = mongoose.model("LessonDiscussion", lessonDiscussionSchema);
