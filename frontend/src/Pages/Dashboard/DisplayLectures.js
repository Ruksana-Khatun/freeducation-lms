import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "../../Layout/Layout";
import {
  deleteCourseLecture,
  getCourseLecture,
} from "../../Redux/lectureSlice";
import axiosInstance from "../../Helper/axiosInstance";

const getLectureStreamUrl = (secureUrl) => {
  if (!secureUrl) return "";
  if (secureUrl.startsWith("http://") || secureUrl.startsWith("https://")) {
    return secureUrl;
  }
  const backendOrigin = (axiosInstance.defaults.baseURL || "").replace(/\/api\/v1\/?$/, "");
  return `${backendOrigin}${secureUrl}`;
};

const getLectureDownloadUrl = (lecture) => {
  const streamUrl = getLectureStreamUrl(lecture?.file?.secure_url);
  if (!streamUrl) return "";
  if (lecture?.fileType === "telegram") {
    const safeTitle = `${lecture?.title || "lecture"}.mp4`.replace(/[^\w.\- ]+/g, "_");
    return `${streamUrl}?download=1&filename=${encodeURIComponent(safeTitle)}`;
  }
  return streamUrl;
};

const DisplayLectures = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // for getting the data from location of previous component
  const courseDetails = useLocation().state;
  const { lectures } = useSelector((state) => state.lecture);
  const { role } = useSelector((state) => state.auth);

  // to play the video accordingly
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

  // function to handle lecture delete
  const handleLectureDelete = async (courseId, lectureId) => {
    const data = { courseId, lectureId };
    await dispatch(deleteCourseLecture(data));
    await dispatch(getCourseLecture(courseDetails._id));
  };

  // fetching the course lecture data
  useEffect(() => {
    (async () => {
      await dispatch(getCourseLecture(courseDetails._id));
    })();
  }, []);
  return (
    <Layout>
      <div className="min-h-[90vh] bg-[#080b12] px-4 py-6 text-white sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
          <header className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-blue-400">Course classroom</p>
              <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">{courseDetails?.title}</h1>
            </div>
            <p className="text-sm text-slate-400">{lectures?.length || 0} lectures</p>
          </header>

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)]">
          {/* left section for playing the video and displaying course details to admin */}
          <section className="h-fit min-w-0 space-y-4 rounded-xl border border-slate-800 bg-[#0d1119] p-3 shadow-lg shadow-black/20 sm:p-4">
            {lectures && lectures[currentVideoIndex]?.fileType === "pdf" ? (
              <div className="flex aspect-video flex-col items-center justify-center space-y-4 rounded-lg border border-slate-700 bg-[#080b12] p-6 text-center">
                <p className="text-sm font-medium text-gray-200">
                  PDF Lecture / Notes
                </p>
                <div className="flex items-center justify-center gap-3">
                  <a
                    href={getLectureStreamUrl(lectures[currentVideoIndex]?.file?.secure_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                  >
                    Open PDF
                  </a>
                  <a
                    href={getLectureStreamUrl(lectures[currentVideoIndex]?.file?.secure_url)}
                    download
                    className="rounded-md border border-blue-500 px-4 py-2 text-sm font-semibold text-blue-300 transition-colors hover:bg-blue-600 hover:text-white"
                  >
                    Download PDF
                  </a>
                </div>
              </div>
            ) : (
              <video
                className="aspect-video w-full rounded-lg bg-black object-contain"
                src={getLectureStreamUrl(lectures && lectures[currentVideoIndex]?.file?.secure_url)}
                controls
                disablePictureInPicture
                controlsList="nodownload"
              ></video>
            )}
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-white">{lectures?.[currentVideoIndex]?.title}</h2>
              {lectures?.[currentVideoIndex]?.fileType !== "pdf" && lectures?.[currentVideoIndex]?.description && (
                <p className="text-sm leading-6 text-slate-400">{lectures[currentVideoIndex].description}</p>
              )}
              {lectures &&
                lectures[currentVideoIndex]?.fileType !== "pdf" &&
                lectures[currentVideoIndex]?.file?.secure_url && (
                  <a
                    href={getLectureDownloadUrl(lectures[currentVideoIndex])}
                    download
                    className="mt-2 inline-block w-full rounded-md bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                  >
                    Download Lecture
                  </a>
                )}
            </div>
          </section>

          <section className="h-fit min-w-0 rounded-xl border border-slate-800 bg-[#0d1119] p-3 shadow-lg shadow-black/20 sm:p-4">
            <header className="mb-3 flex items-center justify-between gap-2">
              <h2 className="font-semibold text-white">Course content</h2>
              {role === "ADMIN" && (
                <button
                  onClick={() =>
                    navigate("/course/addlecture", {
                      state: { ...courseDetails },
                    })
                  }
                  className="rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 sm:text-sm"
                >
                  Add New Lecture
                </button>
              )}
            </header>
            <ol className="max-h-[32rem] space-y-2 overflow-y-auto pr-1">
              {lectures?.map((element, index) => (
                <li key={element._id}>
                  <div className={`flex items-start gap-2 rounded-lg border p-2 transition ${currentVideoIndex === index ? "border-blue-500/60 bg-blue-950/30" : "border-transparent hover:border-slate-700 hover:bg-[#111720]"}`}>
                    <button type="button" onClick={() => setCurrentVideoIndex(index)} aria-current={currentVideoIndex === index ? "true" : undefined} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${currentVideoIndex === index ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300"}`}>{index + 1}</span>
                      <span className="min-w-0 pt-1 text-sm leading-5 text-slate-200">{element.title}</span>
                    </button>
                    {role === "ADMIN" && <button type="button" onClick={() => handleLectureDelete(courseDetails?._id, element?._id)} className="shrink-0 rounded px-2 py-1 text-xs font-medium text-red-300 transition hover:bg-red-500/10">Delete</button>}
                  </div>
                </li>
              ))}
              {!lectures?.length && <li className="rounded-lg border border-dashed border-slate-700 p-5 text-center text-sm text-slate-400">No lectures have been added yet.</li>}
            </ol>
          </section>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DisplayLectures;
