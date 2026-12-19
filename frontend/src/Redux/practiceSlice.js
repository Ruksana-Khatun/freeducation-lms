import { createAsyncThunk, createSlice, isAnyOf } from "@reduxjs/toolkit";
import axiosInstance from "../Helper/axiosInstance";

export const getLessonPractice = createAsyncThunk(
  "practice/getLesson",
  async ({ courseId, lectureId, sort = "latest" }, { rejectWithValue }) => {
    try {
      const [quizResponse, discussionResponse] = await Promise.all([
        axiosInstance.get(`/practice/${courseId}/lessons/${lectureId}/quizzes`),
        axiosInstance.get(`/practice/${courseId}/lessons/${lectureId}/discussions`, { params: { sort } }),
      ]);
      return {
        courseId,
        lectureId,
        quizzes: quizResponse.data.quizzes || [],
        discussions: discussionResponse.data.discussions || [],
      };
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not load lesson practice");
    }
  }
);

export const createQuiz = createAsyncThunk(
  "practice/createQuiz",
  async ({ courseId, lectureId, title, questions }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `/practice/${courseId}/lessons/${lectureId}/quizzes`,
        { title, questions }
      );
      return { courseId, lectureId, quiz: response.data.quiz };
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not create quiz");
    }
  }
);

export const submitQuizAttempt = createAsyncThunk(
  "practice/submitAttempt",
  async ({ quizId, answers }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/practice/quizzes/${quizId}/attempts`, { answers });
      return { quizId, attempt: response.data.attempt };
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not submit quiz");
    }
  }
);

export const getMyQuizAttempts = createAsyncThunk(
  "practice/getAttempts",
  async (quizId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/practice/quizzes/${quizId}/attempts/me`);
      return { quizId, attempts: response.data.attempts || [] };
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not load quiz attempts");
    }
  }
);

export const createDiscussion = createAsyncThunk(
  "practice/createDiscussion",
  async ({ courseId, lectureId, text }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `/practice/${courseId}/lessons/${lectureId}/discussions`,
        { text }
      );
      return { courseId, lectureId, discussion: response.data.discussion };
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not post question");
    }
  }
);

export const replyToDiscussion = createAsyncThunk(
  "practice/reply",
  async ({ discussionId, text }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(`/practice/discussions/${discussionId}/replies`, { text });
      return response.data.discussion;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not post reply");
    }
  }
);

export const moderateDiscussion = createAsyncThunk(
  "practice/moderate",
  async ({ discussionId, status }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(`/practice/discussions/${discussionId}/moderation`, { status });
      return response.data.discussion;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not update discussion visibility");
    }
  }
);

const initialState = {
  courseId: null,
  lectureId: null,
  quizzes: [],
  discussions: [],
  attemptsByQuiz: {},
  latestAttemptByQuiz: {},
  status: "idle",
  actionStatus: "idle",
  actionError: null,
  error: null,
};

const replaceDiscussion = (state, discussion) => {
  const discussionIndex = state.discussions.findIndex((item) => String(item._id) === String(discussion._id));
  if (discussionIndex >= 0) state.discussions[discussionIndex] = discussion;
  else state.discussions.unshift(discussion);
};

const practiceSlice = createSlice({
  name: "practice",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getLessonPractice.pending, (state, action) => {
        state.courseId = action.meta.arg.courseId;
        state.lectureId = action.meta.arg.lectureId;
        state.quizzes = [];
        state.discussions = [];
        state.status = "loading";
        state.error = null;
      })
      .addCase(getLessonPractice.fulfilled, (state, action) => {
        if (String(state.lectureId) !== String(action.payload.lectureId)) return;
        state.quizzes = action.payload.quizzes;
        state.discussions = action.payload.discussions;
        state.status = "succeeded";
      })
      .addCase(getLessonPractice.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(createQuiz.fulfilled, (state, action) => {
        if (String(state.lectureId) === String(action.payload.lectureId)) {
          state.quizzes.push(action.payload.quiz);
        }
      })
      .addCase(submitQuizAttempt.fulfilled, (state, action) => {
        state.latestAttemptByQuiz[action.payload.quizId] = action.payload.attempt;
        state.attemptsByQuiz[action.payload.quizId] = [
          action.payload.attempt,
          ...(state.attemptsByQuiz[action.payload.quizId] || []),
        ];
      })
      .addCase(getMyQuizAttempts.fulfilled, (state, action) => {
        state.attemptsByQuiz[action.payload.quizId] = action.payload.attempts;
        if (!state.latestAttemptByQuiz[action.payload.quizId] && action.payload.attempts[0]) {
          state.latestAttemptByQuiz[action.payload.quizId] = action.payload.attempts[0];
        }
      })
      .addCase(createDiscussion.fulfilled, (state, action) => {
        if (String(state.lectureId) === String(action.payload.lectureId)) {
          state.discussions.unshift(action.payload.discussion);
        }
      })
      .addCase(replyToDiscussion.fulfilled, (state, action) => replaceDiscussion(state, action.payload))
      .addCase(moderateDiscussion.fulfilled, (state, action) => {
        if (action.payload.status === "hidden") {
          state.discussions = state.discussions.filter((item) => String(item._id) !== String(action.payload._id));
        } else {
          replaceDiscussion(state, action.payload);
        }
      })
      .addMatcher(
        isAnyOf(
          createQuiz.pending,
          submitQuizAttempt.pending,
          getMyQuizAttempts.pending,
          createDiscussion.pending,
          replyToDiscussion.pending,
          moderateDiscussion.pending
        ),
        (state) => {
          state.actionStatus = "loading";
          state.actionError = null;
        }
      )
      .addMatcher(
        isAnyOf(
          createQuiz.fulfilled,
          submitQuizAttempt.fulfilled,
          getMyQuizAttempts.fulfilled,
          createDiscussion.fulfilled,
          replyToDiscussion.fulfilled,
          moderateDiscussion.fulfilled
        ),
        (state) => {
          state.actionStatus = "succeeded";
        }
      )
      .addMatcher(
        isAnyOf(
          createQuiz.rejected,
          submitQuizAttempt.rejected,
          getMyQuizAttempts.rejected,
          createDiscussion.rejected,
          replyToDiscussion.rejected,
          moderateDiscussion.rejected
        ),
        (state, action) => {
          state.actionStatus = "failed";
          state.actionError = action.payload || "Practice action failed. Please try again.";
        }
      );
  },
});

export default practiceSlice.reducer;
