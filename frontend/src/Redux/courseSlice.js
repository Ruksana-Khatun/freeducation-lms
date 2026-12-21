import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { toast } from "react-hot-toast";
import axiosInstance from "../Helper/axiosInstance";

const initialState = {
  coursesData: [],
};

// function to get all courses
// export const getAllCourses = createAsyncThunk("/course/get", async () => {
//   try {
//     const res = axiosInstance.get("/courses");

//     toast.promise(res, {
//       loading: "Loading courses data...",
//       success: "Courses loaded successfully",
//       error: "Failed to get courses",
//     });

//     const response = await res;

//     return response.data.courses;
//   } catch (error) {
//     toast.error(error?.response?.data?.message);
//   }
// });
export const getAllCourses = createAsyncThunk("/course/get", async () => {
  try {

    const response = await axiosInstance.get("/course");
    return response.data.courses;
  } catch (error) {
    toast.error(error?.response?.data?.message || "Something went wrong");
  }
});


// function to create a new course
export const createNewCourse = createAsyncThunk(
  "/get/courses",
  async (data) => {
    // creating the form data from user data
    const formData = new FormData();
    formData.append("title", data?.title);
    formData.append("description", data?.description);
    formData.append("category", data?.category);
    formData.append("createdBy", data?.createdBy);
    formData.append("price", data?.price);
    formData.append("featured", String(Boolean(data?.featured)));
    formData.append("thumbnail", data?.thumbnail);

    let res = axiosInstance.post("/course", formData);

      toast.promise(res, {
        loading: "Creating the course...",
        success: "Course created successfully",
        error: (error) => error?.response?.data?.message || "Failed to create course",
      });

    const response = await res;
    return response.data;
  }
);

// function to delete the course
export const deleteCourse = createAsyncThunk("/course/delete", async (id) => {
  let res = axiosInstance.delete(`course/${id}`);

    toast.promise(res, {
      loading: "Deleting the course...",
      success: "Courses deleted successfully",
      error: (error) => error?.response?.data?.message || "Failed to delete course",
    });

    const response = await res;

  return response.data;
});

// function to update the course details
export const updateCourse = createAsyncThunk("/course/update", async (data) => {
  // creating the form data from user data
  const formData = new FormData();
  formData.append("title", data.title);
  formData.append("category", data.category);
  formData.append("createdBy", data.createdBy);
  formData.append("description", data.description);
  formData.append("price", data.price);
  formData.append("featured", String(Boolean(data.featured)));
  if (data.thumbnail) formData.append("thumbnail", data.thumbnail);

    const courseDetails = {
      title: data.title,
      category: data.category,
      createdBy: data.createdBy,
      description: data.description,
      price: Number(data.price),
      featured: Boolean(data.featured),
    };
    let res = axiosInstance.put(`/course/${data.id}`, data.thumbnail ? formData : courseDetails);

    toast.promise(res, {
      loading: "Updating the course...",
      success: "Course updated successfully",
      error: (error) => error?.response?.data?.message || "Failed to update course",
    });

  const response = await res;
  return response.data;
});

const courseSlice = createSlice({
  name: "course",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getAllCourses.fulfilled, (state, action) => {
      if (action.payload) {
        state.coursesData = [...action.payload];
      }
    });
  },
});

export default courseSlice.reducer;
