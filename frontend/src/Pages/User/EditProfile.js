import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { AiOutlineArrowLeft } from "react-icons/ai";
import { BsPersonCircle } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Layout from "../../Layout/Layout";
import { getUserData, updateProfile } from "../../Redux/authSlice";

const EditProfile = () => {
  const dispatch = useDispatch();
  const userData = useSelector((state) => state?.auth?.data);
  const [previewImage, setImagePreview] = useState("");

  const [data, setData] = useState({
    fullName: "",
    avatar: undefined,
    userID: "",
  });

  // Initialize data when userData is available
  useEffect(() => {
    if (userData) {
      setData({
        fullName: userData.fullName || "",
        avatar: undefined,
        userID: userData._id || userData.id || "",
      });
      // Set the current avatar as preview
      if (userData.avatar?.secure_url) {
        setImagePreview(userData.avatar.secure_url);
      }
    }
  }, [userData]);

  // function to handle the image upload
  const getImage = (event) => {
    event.preventDefault();
    // getting the image
    const uploadedImage = event.target.files[0];

    // if image exists then getting the url link of it
    if (uploadedImage) {
      setData({
        ...data,
        avatar: uploadedImage,
      });
      const fileReader = new FileReader();
      fileReader.readAsDataURL(uploadedImage);
      fileReader.addEventListener("load", function () {
        setImagePreview(this.result);
      });
      console.log("📸 New image selected:", uploadedImage.name);
    }
  };

  // function to set the name of user
  const setName = (event) => {
    const { name, value } = event.target;
    const newUserData = { ...data, [name]: value };
    setData(newUserData);
  };

  // function to handle the form submission
  const handleFormSubmit = async (event) => {
    event.preventDefault();

    // checking for the empty field - only fullName is required
    if (!data.fullName) {
      toast.error("Name field is mandatory");
      return;
    }

    // checking the length of name
    if (data.fullName.length < 5) {
      toast.error("Name should have more than 5 characters");
      return;
    }

    // creating the form data from the existing data
    const formData = new FormData();
    formData.append("fullName", data.fullName);
    
    // Only append avatar if a new one was selected
    if (data.avatar) {
      formData.append("avatar", data.avatar);
    }

    const newUserData = [data.userID, formData];

    console.log("🔄 Submitting profile update:", {
      fullName: data.fullName,
      hasAvatar: !!data.avatar,
      userID: data.userID
    });

    // dispatching the api call using the thunk
    await dispatch(updateProfile(newUserData));

    // fetching the data to update
    await dispatch(getUserData());
  };

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[90vh] px-4 py-10">
        <form
          onSubmit={handleFormSubmit}
          className="flex flex-col justify-center gap-5 rounded-lg p-4 text-white w-full max-w-sm border border-slate-800 bg-[#0d1119] shadow-xl shadow-black/20"
        >
          <h1 className="text-center text-2xl sm:text-3xl font-bold">
            Edit Profile Page
          </h1>

          {/* input for image file */}
          <label className="cursor-pointer" htmlFor="image_uploads">
            {previewImage ? (
              <img
                className="w-28 h-28 rounded-full m-auto"
                src={previewImage}
                alt="preview image"
              />
            ) : (
              <BsPersonCircle className="w-28 h-28 rounded-full m-auto" />
            )}
          </label>
          <input
            onChange={getImage}
            className="hidden"
            type="file"
            id="image_uploads"
            name="image_uploads"
            accept=".jpg, .jpeg, .png"
          />
          
          {/* Image selection indicator */}
          {data.avatar && (
            <p className="text-green-400 text-sm text-center">
              ✅ New image selected
            </p>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-lg font-semibold" htmlFor="fullName">
              Full Name
            </label>
            <input
              required
              type="text"
              name="fullName"
              id="fullName"
              placeholder="Enter your full name"
              className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-white outline-none focus:border-blue-500"
              value={data.fullName}
              onChange={setName}
            />
          </div>

          <Link to={"/user/profile"}>
            <p className="link text-accent cursor-pointer flex items-center justify-center w-full gap-2">
              <AiOutlineArrowLeft /> Back to Profile
            </p>
          </Link>

          <button
            className="w-full bg-blue-600 hover:bg-blue-600 transition-all ease-in-out duration-300 rounded-sm py-2 font-semibold text-lg cursor-pointer"
            type="submit"
          >
            Update Profile
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default EditProfile;
