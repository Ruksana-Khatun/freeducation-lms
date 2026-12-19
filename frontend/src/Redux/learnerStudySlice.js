import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../Helper/axiosInstance";

export const getLearnerStudy = createAsyncThunk(
  "learnerStudy/get",
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/study/${courseId}`);
      return { courseId, ...response.data };
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not load your notes and bookmarks");
    }
  }
);

export const saveLearnerNote = createAsyncThunk(
  "learnerStudy/saveNote",
  async ({ courseId, lectureId, content }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.put(`/study/${courseId}/notes/${lectureId}`, { content });
      return { courseId, lectureId, content, notes: response.data.notes };
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not save your note");
    }
  }
);

export const setLessonBookmark = createAsyncThunk(
  "learnerStudy/bookmark",
  async ({ courseId, lectureId, bookmarked }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(`/study/${courseId}/bookmarks/${lectureId}`, { bookmarked });
      return { courseId, bookmarkedLectureIds: response.data.bookmarkedLectureIds };
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not update bookmark");
    }
  }
);

const initialState = {
  courseId: null,
  notes: [],
  bookmarkedLectureIds: [],
  status: "idle",
  saveStatus: "idle",
  error: null,
  saveError: null,
};

const learnerStudySlice = createSlice({
  name: "learnerStudy",
  initialState,
  reducers: {
    noteDraftChanged(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
    noteLessonChanged(state) {
      state.saveStatus = "idle";
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLearnerStudy.pending, (state, action) => {
        state.courseId = action.meta.arg;
        state.notes = [];
        state.bookmarkedLectureIds = [];
        state.status = "loading";
        state.error = null;
      })
      .addCase(getLearnerStudy.fulfilled, (state, action) => {
        if (String(state.courseId) !== String(action.payload.courseId)) return;
        state.notes = action.payload.notes || [];
        state.bookmarkedLectureIds = action.payload.bookmarkedLectureIds || [];
        state.status = "succeeded";
      })
      .addCase(getLearnerStudy.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(saveLearnerNote.pending, (state) => {
        state.saveStatus = "saving";
        state.saveError = null;
      })
      .addCase(saveLearnerNote.fulfilled, (state, action) => {
        if (String(state.courseId) !== String(action.payload.courseId)) return;
        state.notes = action.payload.notes || [];
        state.saveStatus = "saved";
        state.saveError = null;
      })
      .addCase(saveLearnerNote.rejected, (state, action) => {
        state.saveStatus = "failed";
        state.saveError = action.payload;
      })
      .addCase(setLessonBookmark.fulfilled, (state, action) => {
        if (String(state.courseId) !== String(action.payload.courseId)) return;
        state.bookmarkedLectureIds = action.payload.bookmarkedLectureIds || [];
      })
      .addCase(setLessonBookmark.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { noteDraftChanged, noteLessonChanged } = learnerStudySlice.actions;
export default learnerStudySlice.reducer;
