import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { AiOutlineArrowLeft } from "react-icons/ai";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../../Layout/Layout";
import { addCourseLecture } from "../../Redux/lectureSlice";

const AddLectures = () => {
  const courseDetails = useLocation().state;

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [userInput, setUserInput] = useState({
    id: courseDetails?._id,
    lecture: undefined,
    telegramLink: "",
    sourceType: "telegram", // "telegram" | "file"
    title: "",
    videoSrc: "",
    resourceTitle: "",
    resourceUrl: "",
  });

  // function to handle the input box change
  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setUserInput({ ...userInput, [name]: value });
  };

  // function to get video and its link from the input
  const getVideo = (event) => {
    const video = event.target.files[0];
    const source = window.URL.createObjectURL(video);
    setUserInput({ ...userInput, videoSrc: source, lecture: video });
  };

  // function to handle the form submit
  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (!userInput.title.trim()) {
      toast.error("Lecture title is required");
      return;
    }

    if (userInput.sourceType === "telegram" && !userInput.telegramLink.trim()) {
      toast.error("Please provide a Telegram message link");
      return;
    }

    if (userInput.sourceType === "file" && !userInput.lecture) {
      toast.error("Please choose a video or PDF file");
      return;
    }

    if (Boolean(userInput.resourceTitle.trim()) !== Boolean(userInput.resourceUrl.trim())) {
      toast.error("Enter both the resource name and link, or leave both empty");
      return;
    }

    const res = await dispatch(addCourseLecture(userInput));
    if (res?.payload?.success) {
      setUserInput({
        id: courseDetails?._id,
        lecture: undefined,
        telegramLink: "",
        sourceType: userInput.sourceType,
        title: "",
        videoSrc: "",
        resourceTitle: "",
        resourceUrl: "",
      });
    }
  };

  // redirecting the user if no user details
  useEffect(() => {
    if (!courseDetails) {
      navigate(-1);
    }
  }, [courseDetails, navigate]);
  return (
    <Layout>
      <div className="text-white flex flex-col items-center justify-center gap-10 px-4 sm:px-8 lg:px-16 min-h-[90vh]">
        <div className="flex flex-col gap-5 p-4 border border-slate-800 bg-[#0d1119] shadow-xl shadow-black/20 w-full max-w-lg rounded-lg">
          <header className="flex items-center justify-center relative">
            <button
              onClick={() => navigate(-1)}
              className="absolute left-2 text-xl text-blue-400"
            >
              <AiOutlineArrowLeft />
            </button>
            <h1 className="text-xl text-blue-400 font-semibold">
              Add your new lecture
            </h1>
          </header>
          <form onSubmit={handleFormSubmit} className="flex flex-col gap-3">
            <input
              type="text"
              name="title"
              value={userInput.title}
              onChange={handleInputChange}
              placeholder="Enter the title for lecture"
              className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-white outline-none focus:border-blue-500"
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUserInput({ ...userInput, sourceType: "telegram", lecture: undefined, videoSrc: "" })}
                className={`flex-1 py-1.5 text-sm font-semibold rounded border ${
                  userInput.sourceType === "telegram"
                    ? "bg-blue-600 text-black border-blue-500"
                    : "bg-transparent text-white border-gray-600"
                }`}
              >
                Telegram Stream Link
              </button>
              <button
                type="button"
                onClick={() => setUserInput({ ...userInput, sourceType: "file", telegramLink: "" })}
                className={`flex-1 py-1.5 text-sm font-semibold rounded border ${
                  userInput.sourceType === "file"
                    ? "bg-blue-600 text-black border-blue-500"
                    : "bg-transparent text-white border-gray-600"
                }`}
              >
                Upload Video / PDF
              </button>
            </div>

            {userInput.sourceType === "telegram" ? (
              <input
                type="url"
                name="telegramLink"
                value={userInput.telegramLink}
                onChange={handleInputChange}
                placeholder="Paste Telegram link (e.g. https://t.me/c/1234567890/42)"
                className="bg-transparent px-3 py-2 border text-sm"
              />
            ) : userInput.videoSrc ? (
              <video
                src={userInput.videoSrc}
                muted
                controls
                controlsList="nodownload nofullscreen"
                disablePictureInPicture
                className="object-fill rounded-tl-lg rounded-tr-lg w-full"
              ></video>
            ) : (
              <div className="h-48 border flex items-center justify-center cursor-pointer">
                <label
                  htmlFor="lecture"
                  className="font-semibold text-xl cursor-pointer"
                >
                  Choose your video or PDF
                </label>
                <input
                  type="file"
                  name="lecture"
                  id="lecture"
                  onChange={getVideo}
                  accept="video/mp4,video/x-m4v,video/*,application/pdf"
                  className="hidden"
                />
              </div>
            )}

            <div className="grid gap-2 border-t border-slate-800 pt-3">
              <p className="text-sm font-semibold text-slate-200">Optional lesson resource</p>
              <input
                type="text"
                name="resourceTitle"
                value={userInput.resourceTitle}
                onChange={handleInputChange}
                placeholder="Resource name (e.g. lesson slides)"
                className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />
              <input
                type="url"
                name="resourceUrl"
                value={userInput.resourceUrl}
                onChange={handleInputChange}
                placeholder="https://..."
                className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <button className="btn-primary py-1 font-semibold text-lg">
              Add Lecture
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default AddLectures;
