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
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="absolute left-0 inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-xl text-blue-300 transition hover:border-blue-500 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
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
              aria-label="Lecture title"
              required
              className="min-h-11 rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-white outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />

            <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-[#080b12] p-1.5">
              <button
                type="button"
                onClick={() => setUserInput({ ...userInput, sourceType: "telegram", lecture: undefined, videoSrc: "" })}
                aria-pressed={userInput.sourceType === "telegram"}
                className={`min-h-10 rounded-md border px-2 py-2 text-xs font-semibold transition sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  userInput.sourceType === "telegram"
                    ? "border-blue-400 bg-blue-600 text-white shadow-sm shadow-blue-950/40"
                    : "border-transparent bg-slate-900 text-slate-300 hover:border-slate-600 hover:bg-slate-800 hover:text-white"
                }`}
              >
                Telegram Stream Link
              </button>
              <button
                type="button"
                onClick={() => setUserInput({ ...userInput, sourceType: "file", telegramLink: "" })}
                aria-pressed={userInput.sourceType === "file"}
                className={`min-h-10 rounded-md border px-2 py-2 text-xs font-semibold transition sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  userInput.sourceType === "file"
                    ? "border-blue-400 bg-blue-600 text-white shadow-sm shadow-blue-950/40"
                    : "border-transparent bg-slate-900 text-slate-300 hover:border-slate-600 hover:bg-slate-800 hover:text-white"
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
                aria-label="Telegram stream link"
                className="min-h-10 rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-sm text-white outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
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
              <div className="relative flex min-h-40 items-center justify-center rounded-lg border border-dashed border-slate-700 bg-[#080b12] transition hover:border-blue-500 hover:bg-blue-950/10">
                <label
                  htmlFor="lecture"
                  className="flex min-h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 px-4 text-center font-semibold text-slate-200"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-400/30 bg-blue-500/10 text-xl text-blue-300">↑</span>
                  Choose your video or PDF
                  <span className="text-xs font-normal text-slate-500">Select a file from your device</span>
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

            <button type="submit" className="min-h-11 rounded-md border border-blue-400/70 bg-blue-600 px-4 py-2 text-base font-semibold text-white shadow-sm shadow-blue-950/40 transition hover:border-blue-300 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1119]">
              Add Lecture
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default AddLectures;
