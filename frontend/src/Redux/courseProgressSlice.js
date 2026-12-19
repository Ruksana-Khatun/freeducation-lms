import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../Helper/axiosInstance";

export const getMyCourseProgress = createAsyncThunk(
  "courseProgress/getMine",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/progress");
      return response.data.progress || [];
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not load learning progress");
    }
  }
);

export const getCourseProgress = createAsyncThunk(
  "courseProgress/getCourse",
  async (courseId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(`/progress/${courseId}`);
      return response.data.progress;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not load course progress");
    }
  }
);

export const saveCourseProgress = createAsyncThunk(
  "courseProgress/save",
  async ({ courseId, ...progressUpdate }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(`/progress/${courseId}`, progressUpdate);
      return response.data.progress;
    } catch (error) {
      return rejectWithValue(error?.response?.data?.message || "Could not save course progress");
    }
  }
);

const initialState = {
  entries: [],
  overviewStatus: "idle",
  current: null,
  currentCourseId: null,
  currentStatus: "idle",
  error: null,
};

const courseProgressSlice = createSlice({
  name: "courseProgress",
  initialState,
  reducers: {
    clearCurrentCourseProgress(state) {
      state.current = null;
      state.currentCourseId = null;
      state.currentStatus = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMyCourseProgress.pending, (state) => {
        state.entries = [];
        state.overviewStatus = "loading";
      })
      .addCase(getMyCourseProgress.fulfilled, (state, action) => {
        state.entries = action.payload;
        state.overviewStatus = "succeeded";
      })
      .addCase(getMyCourseProgress.rejected, (state) => {
        state.entries = [];
        state.overviewStatus = "failed";
      })
      .addCase(getCourseProgress.pending, (state, action) => {
        state.current = null;
        state.currentCourseId = action.meta.arg;
        state.currentStatus = "loading";
        state.error = null;
      })
      .addCase(getCourseProgress.fulfilled, (state, action) => {
        if (String(state.currentCourseId) !== String(action.meta.arg)) return;
        state.current = action.payload;
        state.currentStatus = "succeeded";
      })
      .addCase(getCourseProgress.rejected, (state, action) => {
        if (String(state.currentCourseId) !== String(action.meta.arg)) return;
        state.currentStatus = "failed";
        state.error = action.payload;
      })
      .addCase(saveCourseProgress.fulfilled, (state, action) => {
        if (String(state.currentCourseId) === String(action.payload.courseId)) {
          state.current = action.payload;
          state.currentStatus = "succeeded";
          state.error = null;
        }
        const existingIndex = state.entries.findIndex(
          (entry) => String(entry.courseId) === String(action.payload.courseId)
        );
        if (existingIndex >= 0) {
          state.entries[existingIndex] = {
            ...state.entries[existingIndex],
            ...action.payload,
          };
        } else {
          state.entries.push(action.payload);
        }
      });
  },
});

export const { clearCurrentCourseProgress } = courseProgressSlice.actions;
export default courseProgressSlice.reducer;
