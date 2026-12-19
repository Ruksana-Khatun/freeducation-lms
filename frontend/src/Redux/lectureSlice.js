import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-hot-toast";
import axiosInstance from "../Helper/axiosInstance";

const initialState = {
  lectures: [],
  status: "idle",
  error: null,
};

// function to get all the lectures
export const getCourseLecture = createAsyncThunk(
  "/course/lecture/get",
  async (courseId, { rejectWithValue }) => {
    try {
      const request = axiosInstance.get(`/course/${courseId}`);
      const response = await toast.promise(request, {
        loading: "Fetching the lectures...",
        success: "Lectures fetched successfully",
        error: (error) => error?.response?.data?.message || "Failed to fetch lectures",
      });
      return response.data;
    } catch (error) {
      return rejectWithValue({
        message: error?.response?.data?.message || "Failed to fetch lectures",
        status: error?.response?.status,
      });
    }
  }
);

// function to add new lecture to the course
export const addCourseLecture = createAsyncThunk(
  "/course/lecture/add",
  async (data) => {
    const formData = new FormData();
    if (data.lecture) {
      formData.append("lecture", data.lecture);
    }
    if (data.telegramLink) {
      formData.append("telegramLink", data.telegramLink);
    }
    formData.append("title", data.title);
    if (data.resourceTitle?.trim() && data.resourceUrl?.trim()) {
      formData.append("resourceTitle", data.resourceTitle.trim());
      formData.append("resourceUrl", data.resourceUrl.trim());
    }

    try {
      let res = axiosInstance.post(`/course/${data.id}`, formData);

      toast.promise(res, {
        loading: "Adding the lecture...",
        success: "Lecture added successfully",
        error: "Failed to add lecture",
      });

      const response = await res;

      return response.data;
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  }
);

// function to delete the lecture from the course
export const deleteCourseLecture = createAsyncThunk(
  "/course/lecture/delete",
  async (data) => {
    console.log(data);
    try {
      let res = axiosInstance.delete(
        `/course/?courseId=${data.courseId}&lectureId=${data.lectureId}`
      );

      toast.promise(res, {
        loading: "Deleting the lecture...",
        success: "Lecture deleted successfully",
        error: "Failed to delete lecture",
      });

      const response = await res;
      return response.data;
    } catch (error) {
      toast.error(error?.response?.data?.message);
    }
  }
);

const lectureSlice = createSlice({
  name: "lecture",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getCourseLecture.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.lectures = [];
      })
      .addCase(getCourseLecture.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.error = null;
        state.lectures = action?.payload?.course?.lectures || [];
      })
      .addCase(getCourseLecture.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || {
          message: action.error?.message || "Failed to fetch lectures",
        };
      })
      .addCase(addCourseLecture.fulfilled, (state, action) => {
        state.lectures = action?.payload?.course?.lectures;
      })
      .addCase(deleteCourseLecture.fulfilled, (state, action) => {
        if (action?.payload?.course?.lectures) {
          state.lectures = action.payload.course.lectures;
        }
      });
  },
});

export default lectureSlice.reducer;
