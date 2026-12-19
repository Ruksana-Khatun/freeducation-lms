import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Layout from "../../Layout/Layout";
import { createNewCourse, updateCourse } from "../../Redux/courseSlice";
import { AiOutlineArrowLeft } from "react-icons/ai";

const CreateCourse = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [thumbnailSize, setThumbnailSize] = useState(null);

  // for getting the data from location of previous component
  const { initialCourseData } = useLocation().state;

  // for storing the user input
  const [userInput, setUserInput] = useState({
    title: initialCourseData?.title,
    category: initialCourseData?.category,
    createdBy: initialCourseData?.createdBy,
    description: initialCourseData?.description,
    price: initialCourseData?.price ?? "",
    thumbnail: null,
    previewImage: initialCourseData?.thumbnail?.secure_url,
  });

  // function to handle the image upload
  const getImage = (event) => {
    event.preventDefault();
    // getting the image
    const uploadedImage = event.target.files[0];
    console.log(uploadedImage);

    // if image exists then getting the url link of it
    if (uploadedImage) {
      // setUserInput({ ...userInput, thumbnail: uploadedImage });
      const fileReader = new FileReader();
      fileReader.addEventListener("load", function () {
        setThumbnailSize(null);
        setUserInput((previousInput) => ({
          ...previousInput,
          previewImage: this.result,
          thumbnail: uploadedImage,
        }));
      });
      fileReader.readAsDataURL(uploadedImage);
    }
  };

  // function to handle user input
  const handleUserInput = (event) => {
    const { name, value } = event.target;
    setUserInput({
      ...userInput,
      [name]: value,
    });
  };

  // function to handle form submission
  const handleFormSubmit = async (event) => {
    event.preventDefault();

    let res = undefined;

    // for creating a new course
    if (initialCourseData.newCourse) {
      //   checking for the empty fields
      console.log(userInput);
      if (
        !userInput.title ||
        !userInput.category ||
        !userInput.createdBy ||
        !userInput.description ||
        !userInput.thumbnail ||
        userInput.price === "" ||
        Number(userInput.price) < 0
      ) {
        toast.error("All fields are mandatory");
        return;
      }

      // calling the api
      res = await dispatch(createNewCourse(userInput));
    }
    // for updating an existing course
    else {
      //   checking for the empty fields
      if (
        !userInput.title ||
        !userInput.category ||
        !userInput.createdBy ||
        !userInput.description ||
        userInput.price === "" || Number(userInput.price) < 0
      ) {
        toast.error("All fields are mandatory");
        return;
      }

      const data = { ...userInput, id: initialCourseData._id };
      // calling the api
      res = await dispatch(updateCourse(data));
    }

    // clearing the input fields
    if (res?.payload?.success) {
      setUserInput({
        title: "",
        category: "",
        createdBy: "",
        description: "",
        thumbnail: undefined,
        previewImage: "",
      });


      // redirecting the user to admin dashboard
      navigate("/admin/dashboard");
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[90vh] px-4 py-10">
        {/* card for creating the new card */}
        <form
          onSubmit={handleFormSubmit}
          className="flex flex-col justify-center gap-5 rounded-lg p-4 text-white w-full max-w-4xl my-10 border border-slate-800 bg-[#0d1119] shadow-xl shadow-black/20 relative"
        >
          <Link
            to={"/admin/dashboard"}
            className="absolute top-8 text-2xl link text-accent cursor-pointer"
          >
            <AiOutlineArrowLeft />
          </Link>

          <h1 className="text-center text-2xl font-bold">
            {!initialCourseData.newCourse ? "Update" : "Create new"}{" "}
            <span>Course</span>
          </h1>

          <main className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* for course basic details */}
            <div className="space-y-6">
              <div>
                {/* input for image file */}
                <label className="cursor-pointer" htmlFor="image_uploads">
                  {userInput.previewImage ? (
                    <img
                      className="aspect-video w-full rounded-md border border-slate-700 object-contain bg-[#080b12]"
                      src={userInput.previewImage}
                      alt="preview image"
                      onLoad={(event) => setThumbnailSize({
                        width: event.currentTarget.naturalWidth,
                        height: event.currentTarget.naturalHeight,
                      })}
                    />
                  ) : (
                    <div className="w-full h-44 m-auto flex items-center justify-center border">
                      <h1 className="font-bold text-lg">
                        Upload your course thumbnail
                      </h1>
                    </div>
                  )}
                </label>
                {thumbnailSize && (
                  <p className="mt-2 text-xs text-slate-400">
                    Thumbnail resolution {thumbnailSize.width} × {thumbnailSize.height}px
                    {thumbnailSize.width < 1280 && (
                      <span className="mt-1 block text-amber-300">This image may look blurry on course cards. Select an original image at least 1280px wide.</span>
                    )}
                  </p>
                )}
                <label htmlFor="image_uploads" className="mt-2 inline-block cursor-pointer text-sm font-medium text-blue-300">
                  {initialCourseData.newCourse ? "Choose thumbnail" : "Replace thumbnail"}
                </label>
                <input
                  onChange={getImage}
                  className="hidden"
                  type="file"
                  id="image_uploads"
                  name="image_uploads"
                  accept=".jpg, .jpeg, .png"
                />
              </div>

              {/* adding the title section */}
              <div className="flex flex-col gap-1">
                <label className="text-lg font-semibold" htmlFor="title">
                  Course Title
                </label>
                <input
                  required
                  type="name"
                  name="title"
                  id="title"
                  placeholder="Enter the course title"
                  className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-white outline-none focus:border-blue-500"
                  value={userInput.title}
                  onChange={handleUserInput}
                />
              </div>
            </div>

            {/* for course description and go to profile button */}

            {/* adding the course description */}
            <div className="flex flex-col gap-1">
              {/* adding the instructor */}
              <div className="flex flex-col gap-1">
                <label className="text-lg font-semibold" htmlFor="createdBy">
                  Instructor Name
                </label>
                <input
                  required
                  type="name"
                  name="createdBy"
                  id="createdBy"
                  placeholder="Enter the instructure name"
                  className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-white outline-none focus:border-blue-500"
                  value={userInput.createdBy}
                  onChange={handleUserInput}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-lg font-semibold" htmlFor="price">Course Price (₹)</label>
                <input
                  required
                  min="0"
                  step="1"
                  type="number"
                  name="price"
                  id="price"
                  placeholder="Enter course price"
                  className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-white outline-none focus:border-blue-500"
                  value={userInput.price}
                  onChange={handleUserInput}
                />
                <p className="text-xs text-slate-400">Set 0 to make this course free.</p>
              </div>

              {/* adding the category */}
              <div className="flex flex-col gap-1">
                <label className="text-lg font-semibold" htmlFor="category">
                  Course Category
                </label>
                <input
                  required
                  type="name"
                  name="category"
                  id="category"
                  placeholder="Enter the category name"
                  className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-white outline-none focus:border-blue-500"
                  value={userInput.category}
                  onChange={handleUserInput}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-lg font-semibold" htmlFor="description">
                  Course Description
                </label>
                <textarea
                  required
                  type="text"
                  name="description"
                  id="description"
                  placeholder={"Write the course description. Use a new line for each paragraph; start topic lines with - or • for bullets."}
                  className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-white outline-none focus:border-blue-500 h-24 overflow-y-scroll resize-none"
                  value={userInput.description}
                  onChange={handleUserInput}
                />
              </div>
            </div>
          </main>

          <button
            className="w-full bg-blue-600 hover:bg-blue-600 transition-all ease-in-out duration-300 rounded-sm py-2 font-semibold text-lg cursor-pointer"
            type="submit"
          >
            {!initialCourseData.newCourse ? "Update Course" : "Create Course"}
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default CreateCourse;
