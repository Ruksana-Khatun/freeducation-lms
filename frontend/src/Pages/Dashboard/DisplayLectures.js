import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiCheck,
  FiCheckCircle,
  FiBookmark,
  FiBookOpen,
  FiChevronLeft,
  FiChevronRight,
  FiDownload,
  FiFileText,
  FiRefreshCw,
  FiSave,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import Layout from "../../Layout/Layout";
import {
  deleteCourseLecture,
  getCourseLecture,
} from "../../Redux/lectureSlice";
import axiosInstance from "../../Helper/axiosInstance";
import { getCourseProgress, saveCourseProgress } from "../../Redux/courseProgressSlice";
import {
  getLearnerStudy,
  noteDraftChanged,
  noteLessonChanged,
  saveLearnerNote,
  setLessonBookmark,
} from "../../Redux/learnerStudySlice";

const keyboardFocusStyles = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1119]";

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
    const downloadUrl = new URL(streamUrl);
    downloadUrl.searchParams.set("download", "1");
    downloadUrl.searchParams.set("filename", safeTitle);
    return downloadUrl.toString();
  }
  if (streamUrl.includes("res.cloudinary.com/") && streamUrl.includes("/video/upload/")) {
    return streamUrl.replace("/video/upload/", "/video/upload/fl_attachment/");
  }
  return streamUrl;
};

const formatDuration = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
};

const DisplayLectures = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const courseDetails = useLocation().state;
  const courseId = courseDetails?._id;
  const videoRef = useRef(null);
  const lastSavedSecond = useRef(0);

  const { lectures = [], status: lectureStatus = "idle", error: lectureError } = useSelector(
    (state) => state.lecture
  );
  const { role, data: userData } = useSelector((state) => state.auth);
  const {
    notes,
    bookmarkedLectureIds,
    status: studyStatus,
    error: studyError,
    saveStatus: noteSaveStatus,
    saveError: noteSaveError,
  } = useSelector(
    (state) => state.learnerStudy
  );
  const {
    current: courseProgress,
    currentCourseId: progressCourseId,
    currentStatus: progressStatus,
  } = useSelector((state) => state.courseProgress);
  const learnerId = userData?._id || userData?.id;

  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [hasVideoError, setHasVideoError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [resumeMessage, setResumeMessage] = useState("");
  const [isProgressRestored, setIsProgressRestored] = useState(false);
  const [studyTab, setStudyTab] = useState("lessons");
  const [lessonSearch, setLessonSearch] = useState("");
  const [lessonFilter, setLessonFilter] = useState("all");
  const [noteDraft, setNoteDraft] = useState("");

  const currentLecture = lectures[currentVideoIndex];
  const hasCurrentLecture = Boolean(currentLecture);
  const isPdfLecture = currentLecture?.fileType === "pdf";
  const lectureStreamUrl = getLectureStreamUrl(currentLecture?.file?.secure_url);
  const completedLectureIds = courseProgress?.completedLectureIds || [];
  const completedLessons = completedLectureIds.length;
  const courseProgressPercent = lectures.length
    ? Math.round((completedLessons / lectures.length) * 100)
    : 0;
  const isCurrentLessonComplete = completedLectureIds.includes(String(currentLecture?._id));
  const isCurrentLessonBookmarked = bookmarkedLectureIds.some(
    (lectureId) => String(lectureId) === String(currentLecture?._id)
  );
  const currentLessonNote = notes.find(
    (note) => String(note.lectureId) === String(currentLecture?._id)
  );
  const hasSavedCurrentLessonNote = Boolean(currentLessonNote?.content?.trim());
  const bookmarkedLectures = lectures.filter((lecture) =>
    bookmarkedLectureIds.some((lectureId) => String(lectureId) === String(lecture._id))
  );
  const savedNotes = notes.filter((note) => note.content?.trim());
  const lectureResources = lectures.flatMap((lecture) =>
    (lecture.resources || []).map((resource) => ({ ...resource, lectureTitle: lecture.title }))
  );
  const filteredLectures = lectures.filter((lecture) => {
    const matchesSearch = lecture.title.toLowerCase().includes(lessonSearch.trim().toLowerCase());
    const isComplete = completedLectureIds.includes(String(lecture._id));
    const matchesFilter = lessonFilter === "all" || (lessonFilter === "completed" ? isComplete : !isComplete);
    return matchesSearch && matchesFilter;
  });
  const playbackStorageKey = useMemo(() => {
    if (!learnerId || !courseId || !currentLecture?._id) return "";
    return `freeEducationPlayback:${learnerId}:${courseId}:${currentLecture._id}`;
  }, [learnerId, courseId, currentLecture?._id]);

  useEffect(() => {
    if (!courseId) {
      navigate("/courses", { replace: true });
      return;
    }
    dispatch(getCourseLecture(courseId));
    setIsProgressRestored(false);
    dispatch(getCourseProgress(courseId));
    dispatch(getLearnerStudy(courseId));
  }, [courseId, dispatch, navigate]);

  useEffect(() => {
    setNoteDraft(currentLessonNote?.content || "");
  }, [currentLecture?._id, currentLessonNote?.content]);

  useEffect(() => {
    dispatch(noteLessonChanged());
  }, [currentLecture?._id, dispatch]);

  useEffect(() => {
    if (
      lectureStatus !== "succeeded" ||
      progressStatus === "idle" ||
      progressStatus === "loading"
    ) return;
    if (String(progressCourseId) !== String(courseId)) return;
    if (isProgressRestored) return;

    if (
      progressStatus === "succeeded" &&
      String(courseProgress?.courseId) === String(courseId)
    ) {
      const lastWatchedIndex = lectures.findIndex(
        (lecture) => String(lecture._id) === String(courseProgress.lastWatchedLectureId)
      );
      if (lastWatchedIndex >= 0) {
        setCurrentVideoIndex(lastWatchedIndex);
      }
    }

    setIsProgressRestored(true);
  }, [
    courseId,
    courseProgress,
    isProgressRestored,
    lectures,
    lectureStatus,
    progressCourseId,
    progressStatus,
  ]);

  useEffect(() => {
    if (lectures.length > 0 && currentVideoIndex >= lectures.length) {
      setCurrentVideoIndex(lectures.length - 1);
    }
  }, [currentVideoIndex, lectures.length]);

  useEffect(() => {
    setPlaybackTime(0);
    setVideoDuration(0);
    setResumeMessage("");
    setHasVideoError(false);
    lastSavedSecond.current = 0;
    setIsVideoLoading(Boolean(hasCurrentLecture && !isPdfLecture && lectureStreamUrl));
  }, [currentLecture?._id, hasCurrentLecture, isPdfLecture, lectureStreamUrl, retryCount]);

  useEffect(() => {
    if (!isProgressRestored || !currentLecture?._id) return;
    if (
      progressStatus === "succeeded" &&
      String(courseProgress?.lastWatchedLectureId) === String(currentLecture._id)
    ) {
      return;
    }

    dispatch(
      saveCourseProgress({
        courseId,
        lastWatchedLectureId: currentLecture._id,
      })
    );
  }, [
    courseId,
    courseProgress?.lastWatchedLectureId,
    currentLecture?._id,
    dispatch,
    isProgressRestored,
    progressStatus,
  ]);

  const handleLectureDelete = async (lectureId) => {
    await dispatch(deleteCourseLecture({ courseId, lectureId }));
    await dispatch(getCourseLecture(courseId));
  };

  const savePlaybackPosition = (videoElement = videoRef.current) => {
    if (!playbackStorageKey || !videoElement || !Number.isFinite(videoElement.currentTime)) return;

    const currentSecond = Math.floor(videoElement.currentTime);
    if (currentSecond < 1 || (videoElement.duration && currentSecond >= videoElement.duration - 1)) return;

    try {
      window.localStorage.setItem(playbackStorageKey, String(currentSecond));
      lastSavedSecond.current = currentSecond;
    } catch (storageError) {
      console.error("Could not save lesson playback position", storageError);
    }
  };

  const handleVideoMetadataLoaded = (event) => {
    const videoElement = event.currentTarget;
    setVideoDuration(videoElement.duration);
    setIsVideoLoading(false);
    setHasVideoError(false);

    if (!playbackStorageKey) return;

    try {
      const savedPosition = Number(window.localStorage.getItem(playbackStorageKey));
      if (Number.isFinite(savedPosition) && savedPosition > 0 && savedPosition < videoElement.duration - 1) {
        videoElement.currentTime = savedPosition;
        setPlaybackTime(savedPosition);
        setResumeMessage(`Resumed from ${formatDuration(savedPosition)}`);
      } else if (savedPosition > 0) {
        window.localStorage.removeItem(playbackStorageKey);
      }
    } catch (storageError) {
      console.error("Could not restore lesson playback position", storageError);
    }
  };

  const handleVideoTimeUpdate = (event) => {
    const videoElement = event.currentTarget;
    const currentSecond = Math.floor(videoElement.currentTime);
    setPlaybackTime((previousTime) => (Math.floor(previousTime) === currentSecond ? previousTime : currentSecond));

    if (currentSecond - lastSavedSecond.current >= 5) {
      savePlaybackPosition(videoElement);
    }
  };

  const handleVideoEnded = () => {
    if (playbackStorageKey) {
      try {
        window.localStorage.removeItem(playbackStorageKey);
      } catch (storageError) {
        console.error("Could not clear completed lesson playback position", storageError);
      }
    }
    setPlaybackTime(videoDuration);
    lastSavedSecond.current = 0;
  };

  const handleVideoRetry = () => {
    setHasVideoError(false);
    setIsVideoLoading(true);
    setRetryCount((previousCount) => previousCount + 1);
  };

  const handleToggleLessonCompletion = () => {
    if (!currentLecture?._id) return;
    dispatch(
      saveCourseProgress({
        courseId,
        completedLectureId: currentLecture._id,
        isCompleted: !isCurrentLessonComplete,
      })
    );
  };

  const handleToggleBookmark = () => {
    if (!currentLecture?._id) return;
    dispatch(setLessonBookmark({
      courseId,
      lectureId: currentLecture._id,
      bookmarked: !isCurrentLessonBookmarked,
    }));
  };

  const handleSaveNote = () => {
    if (!currentLecture?._id) return;
    dispatch(saveLearnerNote({ courseId, lectureId: currentLecture._id, content: noteDraft }));
  };

  const handleDeleteNote = async () => {
    if (!currentLecture?._id || !hasSavedCurrentLessonNote) return;
    const result = await dispatch(
      saveLearnerNote({ courseId, lectureId: currentLecture._id, content: "" })
    );
    if (result.meta.requestStatus === "fulfilled") {
      setNoteDraft("");
    }
  };

  const handleNoteDraftChange = (event) => {
    setNoteDraft(event.target.value);
    dispatch(noteDraftChanged());
  };

  const selectLecture = (lectureId) => {
    const lectureIndex = lectures.findIndex((lecture) => String(lecture._id) === String(lectureId));
    if (lectureIndex >= 0) {
      setStudyTab("lessons");
      goToLesson(lectureIndex);
    }
  };

  const goToLesson = (lessonIndex) => {
    if (lessonIndex < 0 || lessonIndex >= lectures.length) return;
    savePlaybackPosition();
    setCurrentVideoIndex(lessonIndex);
  };

  const getLectureLoadMessage = () => {
    if (lectureError?.status === 401) return "Your sign-in session may have expired. Sign in again to continue.";
    if (lectureError?.status === 403) return "This course is not available for this account.";
    return lectureError?.message || "Course lessons could not be loaded. Please try again.";
  };

  return (
    <Layout>
      <main className="min-h-[90vh] bg-[#080b12] px-4 py-6 text-white sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
          <header className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-blue-300">Course classroom</p>
              <h1 className="mt-1 truncate text-xl font-bold text-white sm:text-2xl">{courseDetails?.title}</h1>
            </div>
            <p className="text-sm text-slate-400">{lectures.length} {lectures.length === 1 ? "lecture" : "lectures"}</p>
          </header>

          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,1fr)]">
            <section className="min-w-0 space-y-4 rounded-xl border border-slate-800 bg-[#0d1119] p-3 shadow-lg shadow-black/20 sm:p-4" aria-label="Current lesson player">
              {lectureStatus === "loading" && !currentLecture ? (
                <div className="flex aspect-video items-center justify-center rounded-lg bg-[#080b12] text-sm text-slate-300" role="status">
                  Loading course lessons...
                </div>
              ) : lectureStatus === "failed" && !currentLecture ? (
                <div className="flex aspect-video flex-col items-center justify-center gap-4 rounded-lg bg-[#080b12] p-6 text-center" role="alert">
                  <p className="max-w-md text-sm leading-6 text-slate-300">{getLectureLoadMessage()}</p>
                  {lectureError?.status === 401 ? (
                    <button type="button" onClick={() => navigate("/login")} className={`rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 ${keyboardFocusStyles}`}>Sign in</button>
                  ) : (
                    <button type="button" onClick={() => dispatch(getCourseLecture(courseId))} className={`inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 ${keyboardFocusStyles}`}>
                      <FiRefreshCw aria-hidden="true" /> Try again
                    </button>
                  )}
                </div>
              ) : lectureStatus === "succeeded" && !currentLecture ? (
                <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg bg-[#080b12] p-6 text-center">
                  <FiFileText className="h-8 w-8 text-slate-500" aria-hidden="true" />
                  <p className="text-sm font-medium text-slate-200">No lessons are available yet.</p>
                  {role === "ADMIN" && <p className="text-sm text-slate-400">Add a lesson from the course content panel.</p>}
                </div>
              ) : isPdfLecture ? (
                lectureStreamUrl ? (
                  <div className="flex aspect-video flex-col items-center justify-center gap-4 rounded-lg border border-slate-700 bg-[#080b12] p-6 text-center">
                    <FiFileText className="h-10 w-10 text-blue-300" aria-hidden="true" />
                    <p className="text-sm font-medium text-slate-200">PDF lesson</p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <a href={lectureStreamUrl} target="_blank" rel="noreferrer" className={`rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500 ${keyboardFocusStyles}`}>Open PDF</a>
                      <a href={lectureStreamUrl} download className={`rounded-md border border-blue-500 px-4 py-2 text-sm font-semibold text-blue-300 transition-colors hover:bg-blue-600 hover:text-white ${keyboardFocusStyles}`}>Download PDF</a>
                    </div>
                  </div>
                ) : (
                  <div className="flex aspect-video items-center justify-center rounded-lg bg-[#080b12] p-6 text-center text-sm text-slate-300" role="alert">This lesson file is unavailable. Please contact the course admin.</div>
                )
              ) : !lectureStreamUrl ? (
                <div className="flex aspect-video items-center justify-center rounded-lg bg-[#080b12] p-6 text-center text-sm text-slate-300" role="alert">This lesson video is unavailable. Please contact the course admin.</div>
              ) : (
                <div className="relative aspect-video overflow-hidden rounded-lg bg-black">
                  <video
                    key={`${currentLecture?._id || currentVideoIndex}-${retryCount}`}
                    ref={videoRef}
                    className="h-full w-full bg-black object-contain"
                    src={lectureStreamUrl}
                    controls
                    preload="metadata"
                    disablePictureInPicture
                    controlsList="nodownload"
                    aria-label={`Video lesson: ${currentLecture?.title || "Current lesson"}`}
                    onLoadStart={() => setIsVideoLoading(true)}
                    onLoadedMetadata={handleVideoMetadataLoaded}
                    onCanPlay={() => setIsVideoLoading(false)}
                    onTimeUpdate={handleVideoTimeUpdate}
                    onPause={(event) => savePlaybackPosition(event.currentTarget)}
                    onEnded={handleVideoEnded}
                    onError={() => {
                      setIsVideoLoading(false);
                      setHasVideoError(true);
                    }}
                  />
                  {!hasVideoError && (
                    <a
                      href={getLectureDownloadUrl(currentLecture)}
                      aria-label="Download video"
                      title="Download video"
                      className={`absolute bottom-8 right-24 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-blue-600 ${keyboardFocusStyles}`}
                    >
                      <FiDownload className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  {isVideoLoading && !hasVideoError && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/60 text-sm text-slate-200" role="status" aria-live="polite">Loading lesson video...</div>
                  )}
                  {hasVideoError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#080b12]/95 p-6 text-center" role="alert">
                      <p className="max-w-sm text-sm leading-6 text-slate-300">We could not play this lesson. Check your connection and try again.</p>
                      <button type="button" onClick={handleVideoRetry} className={`inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 ${keyboardFocusStyles}`}>
                        <FiRefreshCw aria-hidden="true" /> Retry video
                      </button>
                    </div>
                  )}
                </div>
              )}

              {currentLecture && (
                <div className="flex flex-col gap-4 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-blue-300">
                      Lesson {currentVideoIndex + 1} of {lectures.length}
                      {!isPdfLecture && videoDuration > 0 && ` · ${formatDuration(videoDuration)}`}
                      {isPdfLecture && " · PDF"}
                    </p>
                    <h2 className="mt-1 break-words text-lg font-semibold text-white">{currentLecture.title}</h2>
                    {resumeMessage && <p className="mt-1 text-xs text-slate-400" role="status">{resumeMessage}</p>}
                    {!isPdfLecture && videoDuration > 0 && !hasVideoError && (
                      <p className="mt-1 text-xs text-slate-400" aria-live="off">{formatDuration(playbackTime)} / {formatDuration(videoDuration)}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" onClick={() => goToLesson(currentVideoIndex - 1)} disabled={currentVideoIndex === 0} aria-label="Previous lesson" className={`inline-flex min-h-10 items-center gap-1 rounded-md border border-slate-700 px-3 text-sm font-medium text-slate-200 transition hover:border-blue-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 ${keyboardFocusStyles}`}>
                      <FiChevronLeft aria-hidden="true" /> Previous
                    </button>
                    <button type="button" onClick={() => goToLesson(currentVideoIndex + 1)} disabled={currentVideoIndex >= lectures.length - 1} aria-label="Next lesson" className={`inline-flex min-h-10 items-center gap-1 rounded-md bg-blue-600 px-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40 ${keyboardFocusStyles}`}>
                      Next <FiChevronRight aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {currentLecture && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleToggleLessonCompletion}
                    aria-pressed={isCurrentLessonComplete}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-md border px-3 text-sm font-semibold transition ${isCurrentLessonComplete ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20" : "border-slate-700 text-slate-200 hover:border-blue-500 hover:text-white"} ${keyboardFocusStyles}`}
                  >
                    <FiCheckCircle aria-hidden="true" />
                    {isCurrentLessonComplete ? "Mark as incomplete" : "Mark lesson complete"}
                  </button>
                </div>
              )}

              {currentLecture && (
                <section className="rounded-lg border border-slate-800 bg-[#080b12] p-4" aria-labelledby="lesson-notes-heading">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 id="lesson-notes-heading" className="font-semibold text-slate-100">My notes</h3>
                      <p className="mt-1 text-xs text-slate-400">Private to your account and saved for this lesson.</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleBookmark}
                      aria-pressed={isCurrentLessonBookmarked}
                      className={`inline-flex min-h-9 items-center gap-2 rounded-md border px-3 text-sm font-semibold transition ${isCurrentLessonBookmarked ? "border-blue-500/50 bg-blue-500/10 text-blue-200" : "border-slate-700 text-slate-300 hover:border-blue-500 hover:text-white"} ${keyboardFocusStyles}`}
                    >
                      <FiBookmark aria-hidden="true" />
                      {isCurrentLessonBookmarked ? "Bookmarked" : "Bookmark lesson"}
                    </button>
                  </div>
                  <textarea
                    value={noteDraft}
                    onChange={handleNoteDraftChange}
                    maxLength={20000}
                    rows={4}
                    placeholder="Write a note for this lesson..."
                    className="mt-3 w-full resize-y rounded-md border border-slate-700 bg-[#0d1119] p-3 text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-500 focus:border-blue-500"
                    aria-label="Notes for current lesson"
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">{noteDraft.length}/20,000</span>
                    <div className="flex items-center gap-2">
                      {hasSavedCurrentLessonNote && (
                        <button
                          type="button"
                          onClick={handleDeleteNote}
                          disabled={noteSaveStatus === "saving"}
                          className={`inline-flex min-h-9 items-center gap-2 rounded-md border border-red-900/70 px-3 text-sm font-semibold text-red-300 transition hover:bg-red-950/40 disabled:cursor-wait disabled:opacity-60 ${keyboardFocusStyles}`}
                        >
                          <FiTrash2 aria-hidden="true" /> Delete note
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleSaveNote}
                        disabled={studyStatus === "loading" || noteSaveStatus === "saving"}
                        className={`inline-flex min-h-9 items-center gap-2 rounded-md bg-blue-600 px-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-wait disabled:opacity-60 ${keyboardFocusStyles}`}
                      >
                        <FiSave aria-hidden="true" />
                        {noteSaveStatus === "saving" ? "Saving..." : noteSaveStatus === "saved" ? "Saved" : noteSaveStatus === "failed" ? "Retry save" : "Save note"}
                      </button>
                    </div>
                  </div>
                  {noteSaveError && <p className="mt-2 text-sm text-red-300" role="alert">{noteSaveError}</p>}
                  {studyStatus === "failed" && studyError && <p className="mt-2 text-sm text-amber-300" role="alert">Could not load saved notes: {studyError}</p>}
                </section>
              )}

            </section>

            <section className="h-fit min-w-0 rounded-xl border border-slate-800 bg-[#0d1119] p-3 shadow-lg shadow-black/20 sm:p-4 lg:sticky lg:top-24">
              <header className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-white">Course content</h2>
                  <p className="mt-1 text-xs text-slate-400">{currentLecture ? `Lesson ${currentVideoIndex + 1} selected` : "Choose a lesson to begin"}</p>
                </div>
                {role === "ADMIN" && (
                  <button
                    type="button"
                    onClick={() => navigate("/course/addlecture", { state: { ...courseDetails } })}
                    className={`rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 sm:text-sm ${keyboardFocusStyles}`}
                  >
                    Add New Lecture
                  </button>
                )}
              </header>
              <nav className="mb-4 grid grid-cols-4 gap-1 rounded-lg bg-[#080b12] p-1" aria-label="Study tools">
                {[
                  ["lessons", "Lessons"],
                  ["notes", "Notes"],
                  ["bookmarks", "Bookmarks"],
                  ["resources", "Resources"],
                ].map(([tabId, tabLabel]) => (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => setStudyTab(tabId)}
                    aria-pressed={studyTab === tabId}
                    className={`min-h-9 rounded-md px-2 text-xs font-semibold transition sm:text-sm ${studyTab === tabId ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"} ${keyboardFocusStyles}`}
                  >
                    {tabLabel}
                  </button>
                ))}
              </nav>
              <div className="mb-4 rounded-lg border border-slate-800 bg-[#080b12] p-3">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-slate-300">Course progress</span>
                  <span className="text-slate-400">{completedLessons} of {lectures.length} lessons · {courseProgressPercent}%</span>
                </div>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"
                  role="progressbar"
                  aria-label="Course completion"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={courseProgressPercent}
                >
                  <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${courseProgressPercent}%` }} />
                </div>
              </div>
              {studyTab === "lessons" && (
                <div className="mb-3 flex flex-col gap-2 sm:flex-row">
                  <label className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-slate-700 bg-[#080b12] px-3 text-slate-400 focus-within:border-blue-500">
                    <FiSearch aria-hidden="true" />
                    <input
                      type="search"
                      value={lessonSearch}
                      onChange={(event) => setLessonSearch(event.target.value)}
                      placeholder="Search lessons"
                      className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                    />
                  </label>
                  <select
                    value={lessonFilter}
                    onChange={(event) => setLessonFilter(event.target.value)}
                    aria-label="Filter lessons by completion"
                    className="min-h-10 rounded-md border border-slate-700 bg-[#080b12] px-3 text-sm text-slate-200 outline-none focus:border-blue-500"
                  >
                    <option value="all">All lessons</option>
                    <option value="completed">Completed</option>
                    <option value="incomplete">Not completed</option>
                  </select>
                </div>
              )}
              <ol className="max-h-[32rem] space-y-2 overflow-y-auto pr-1 lg:max-h-[calc(100vh-10rem)]" aria-label="Course lessons">
                {studyTab === "lessons" && lectureStatus === "loading" && (
                  <li className="rounded-lg border border-slate-800 p-4 text-sm text-slate-400" role="status">Loading course lessons...</li>
                )}
                {studyTab === "lessons" && lectureStatus === "failed" && (
                  <li className="rounded-lg border border-red-900/60 bg-red-950/20 p-4 text-sm text-red-200" role="alert">{getLectureLoadMessage()}</li>
                )}
                {studyTab === "lessons" && lectureStatus === "succeeded" && filteredLectures.map((lecture) => {
                  const index = lectures.findIndex((courseLecture) => String(courseLecture._id) === String(lecture._id));
                  return (
                  <li key={lecture._id}>
                    <div className={`flex items-start gap-2 rounded-lg border p-2 transition ${currentVideoIndex === index ? "border-blue-500/60 bg-blue-950/30" : "border-transparent hover:border-slate-700 hover:bg-[#111720]"}`}>
                      <button type="button" onClick={() => goToLesson(index)} aria-current={currentVideoIndex === index ? "true" : undefined} className={`flex min-w-0 flex-1 items-start gap-3 text-left ${keyboardFocusStyles}`}>
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${completedLectureIds.includes(String(lecture._id)) ? "bg-emerald-500/15 text-emerald-300" : currentVideoIndex === index ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300"}`}>
                          {completedLectureIds.includes(String(lecture._id)) ? <FiCheck aria-hidden="true" /> : index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block break-words text-sm leading-5 text-slate-200">{lecture.title}</span>
                          <span className="mt-1 block text-xs text-slate-500">
                            {completedLectureIds.includes(String(lecture._id)) ? "Completed" : lecture.fileType === "pdf" ? "PDF" : "Video"}
                          </span>
                        </span>
                      </button>
                      {role === "ADMIN" && <button type="button" onClick={() => handleLectureDelete(lecture._id)} className={`shrink-0 rounded px-2 py-1 text-xs font-medium text-red-300 transition hover:bg-red-500/10 ${keyboardFocusStyles}`}>Delete</button>}
                    </div>
                  </li>
                  );
                })}
                {studyTab === "lessons" && lectureStatus === "succeeded" && filteredLectures.length === 0 && (
                  <li className="rounded-lg border border-dashed border-slate-700 p-5 text-center text-sm text-slate-400">
                    {lectures.length === 0 ? "No lessons have been added yet." : "No lessons match these filters."}
                  </li>
                )}
                {studyTab === "bookmarks" && bookmarkedLectures.map((lecture) => (
                  <li key={lecture._id}>
                    <button type="button" onClick={() => selectLecture(lecture._id)} className={`w-full rounded-lg border border-slate-800 p-3 text-left text-sm text-slate-200 hover:border-blue-500 ${keyboardFocusStyles}`}>
                      <span className="block font-medium">{lecture.title}</span>
                      <span className="mt-1 block text-xs text-slate-500">Open bookmarked lesson</span>
                    </button>
                  </li>
                ))}
                {studyTab === "bookmarks" && bookmarkedLectures.length === 0 && (
                  <li className="rounded-lg border border-dashed border-slate-700 p-5 text-center text-sm text-slate-400">No bookmarked lessons yet.</li>
                )}
                {studyTab === "notes" && savedNotes.map((note) => {
                  const lecture = lectures.find((item) => String(item._id) === String(note.lectureId));
                  if (!lecture) return null;
                  return (
                    <li key={note._id || note.lectureId}>
                      <article className="rounded-lg border border-slate-800 p-3">
                        <button type="button" onClick={() => selectLecture(lecture._id)} className={`text-left font-semibold text-blue-300 hover:text-white ${keyboardFocusStyles}`}>
                          {lecture.title} <span aria-hidden="true">↗</span>
                        </button>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">{note.content}</p>
                      </article>
                    </li>
                  );
                })}
                {studyTab === "notes" && savedNotes.length === 0 && (
                  <li className="rounded-lg border border-dashed border-slate-700 p-5 text-center text-sm text-slate-400">No saved notes yet. Add a note beside the lesson player.</li>
                )}
                {studyTab === "resources" && lectureResources.map((resource) => (
                  <li key={`${resource.lectureTitle}-${resource.url}`}>
                    <a href={resource.url} target="_blank" rel="noreferrer" className={`block rounded-lg border border-slate-800 p-3 text-sm transition hover:border-blue-500 ${keyboardFocusStyles}`}>
                      <span className="block font-medium text-blue-300">{resource.title}</span>
                      <span className="mt-1 block text-xs text-slate-400">{resource.lectureTitle}</span>
                    </a>
                  </li>
                ))}
                {studyTab === "resources" && lectureResources.length === 0 && (
                  <li className="rounded-lg border border-dashed border-slate-700 p-5 text-center text-sm text-slate-400">No resources have been added to these lessons yet.</li>
                )}
              </ol>
            </section>
          </div>
        </div>
      </main>
    </Layout>
  );
};

export default DisplayLectures;
