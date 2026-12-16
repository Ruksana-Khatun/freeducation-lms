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
      <div className="flex flex-col gap-10 items-center justify-center min-h-[90vh] py-10 text-white mx-[5%]">
        {/* displaying the course name */}

        <h1 className="text-center text-2xl font-semibold text-yellow-500">
          Course Name : {courseDetails?.title}
        </h1>

        <div className="flex justify-center gap-10 w-full">
          {/* left section for playing the video and displaying course details to admin */}
          {console.log(lectures[currentVideoIndex])}
          <div className="space-y-5 w-[28rem] p-2 rounded-lg shadow-[0_0_10px_black]">
            {lectures && lectures[currentVideoIndex]?.fileType === "pdf" ? (
              <div className="p-6 border border-gray-700 rounded-lg text-center space-y-4 bg-zinc-900/60">
                <p className="text-sm font-medium text-gray-200">
                  PDF Lecture / Notes
                </p>
                <div className="flex items-center justify-center gap-3">
                  <a
                    href={getLectureStreamUrl(lectures[currentVideoIndex]?.file?.secure_url)}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-yellow-500 hover:bg-yellow-400 text-black px-4 py-2 rounded-md font-semibold text-sm transition-colors"
                  >
                    Open PDF
                  </a>
                  <a
                    href={getLectureStreamUrl(lectures[currentVideoIndex]?.file?.secure_url)}
                    download
                    className="border border-yellow-500 text-yellow-400 hover:bg-yellow-500 hover:text-black px-4 py-2 rounded-md font-semibold text-sm transition-colors"
                  >
                    Download PDF
                  </a>
                </div>
              </div>
            ) : (
              <video
                className="object-fill rounded-tl-lg rounded-tr-lg w-full"
                src={getLectureStreamUrl(lectures && lectures[currentVideoIndex]?.file?.secure_url)}
                controls
                disablePictureInPicture
                controlsList="nodownload"
              ></video>
            )}
            <div>
              <h1>
                <span className="text-yellow-500">Title : </span>
                {lectures && lectures[currentVideoIndex]?.title}
              </h1>
              <p>
                {" "}
                <span className="text-yellow-500 line-clamp-4">
                  Description :{" "}
                </span>
                {lectures && lectures[currentVideoIndex]?.description}
              </p>
              {lectures &&
                lectures[currentVideoIndex]?.fileType !== "pdf" &&
                lectures[currentVideoIndex]?.file?.secure_url && (
                  <a
                    href={getLectureDownloadUrl(lectures[currentVideoIndex])}
                    download
                    className="mt-3 inline-block w-full text-center bg-yellow-500 hover:bg-yellow-400 text-black font-semibold py-2 px-4 rounded-md text-sm transition-colors"
                  >
                    Download Lecture
                  </a>
                )}
            </div>
          </div>

          {/* right section for displaying all the lectures of the course */}
          <ul className="w-[28rem] p-2 rounded-lg shadow-[0_0_10px_black] space-y-4">
            <li className="font-semibold text-xl text-yellow-500 flex items-center justify-between">
              <p>Lectures List</p>
              {role === "ADMIN" && (
                <button
                  onClick={() =>
                    navigate("/course/addlecture", {
                      state: { ...courseDetails },
                    })
                  }
                  className="btn-primary px-2 py-1 rounded-md font-semibold text-sm"
                >
                  Add New Lecture
                </button>
              )}
            </li>
            {lectures &&
              lectures.map((element, index) => {
                return (
                  <li className="space-y-2" key={element._id}>
                    <p
                      className="cursor-pointer"
                      onClick={() => setCurrentVideoIndex(index)}
                    >
                      <span className="text-yellow-500">
                        {" "}
                        Lecture {index + 1} :{" "}
                      </span>
                      {element?.title}
                    </p>
                    {role === "ADMIN" && (
                      <button
                        onClick={() =>
                          handleLectureDelete(courseDetails?._id, element?._id)
                        }
                        className="btn-primary px-2 py-1 rounded-md font-semibold text-sm"
                      >
                        Delete Lecture
                      </button>
                    )}
                  </li>
                );
              })}
          </ul>
        </div>
      </div>
    </Layout>
  );
};

export default DisplayLectures;
