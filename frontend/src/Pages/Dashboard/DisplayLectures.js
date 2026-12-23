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
  FiEdit2,
  FiFileText,
  FiMessageCircle,
  FiPlus,
  FiRefreshCw,
  FiSave,
  FiSend,
  FiSearch,
  FiTarget,
  FiTrash2,
  FiX,
} from "react-icons/fi";
import Layout from "../../Layout/Layout";
import {
  deleteCourseLecture,
  getCourseLecture,
  updateCourseLectureResource,
  updateCourseLectureTitle,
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
import {
  createDiscussion,
  createQuiz,
  getLessonPractice,
  getMyQuizAttempts,
  moderateDiscussion,
  replyToDiscussion,
  submitQuizAttempt,
  updateQuiz,
} from "../../Redux/practiceSlice";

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

const createEmptyQuestion = () => ({ prompt: "", options: ["", "", "", ""], correctOption: 0, explanation: "" });
const normalizeQuizQuestionDraft = (question) => {
  const safeQuestion = question && typeof question === "object" ? question : {};
  return {
    ...safeQuestion,
    correctOption: Number.isInteger(safeQuestion.correctOption)
      ? safeQuestion.correctOption
      : safeQuestion.correctOptionIndex,
  };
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
  const practice = useSelector((state) => state.practice);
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
  const [videoErrorMessage, setVideoErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [playbackTime, setPlaybackTime] = useState(0);
  const [resumeMessage, setResumeMessage] = useState("");
  const [isProgressRestored, setIsProgressRestored] = useState(false);
  const [studyTab, setStudyTab] = useState("overview");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileLessonsOpen, setIsMobileLessonsOpen] = useState(false);
  const [editingLectureId, setEditingLectureId] = useState("");
  const [lectureTitleDraft, setLectureTitleDraft] = useState("");
  const [isLectureTitleSaving, setIsLectureTitleSaving] = useState(false);
  const [editingResourceId, setEditingResourceId] = useState("");
  const [resourceTitleDraft, setResourceTitleDraft] = useState("");
  const [resourceUrlDraft, setResourceUrlDraft] = useState("");
  const [isResourceSaving, setIsResourceSaving] = useState(false);
  const [lessonSearch, setLessonSearch] = useState("");
  const [lessonFilter, setLessonFilter] = useState("all");
  const [noteDraft, setNoteDraft] = useState("");
  const [discussionDraft, setDiscussionDraft] = useState("");
  const [replyDrafts, setReplyDrafts] = useState({});
  const [discussionSort, setDiscussionSort] = useState("latest");
  const [quizTitleDraft, setQuizTitleDraft] = useState("");
  const [quizMaxAttemptsDraft, setQuizMaxAttemptsDraft] = useState(0);
  const [quizQuestionDrafts, setQuizQuestionDrafts] = useState([createEmptyQuestion()]);
  const [quizInputMode, setQuizInputMode] = useState("form");
  const [quizJsonDraft, setQuizJsonDraft] = useState("");
  const [editingQuizId, setEditingQuizId] = useState("");
  const [quizFormError, setQuizFormError] = useState("");
  const [quizAnswers, setQuizAnswers] = useState({});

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
    (lecture.resources || []).map((resource) => ({ ...resource, lectureId: lecture._id, lectureTitle: lecture.title }))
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
    if (!courseId || !currentLecture?._id) return;
    dispatch(getLessonPractice({ courseId, lectureId: currentLecture._id, sort: discussionSort }));
  }, [courseId, currentLecture?._id, discussionSort, dispatch]);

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
    setVideoErrorMessage("");
    lastSavedSecond.current = 0;
    setIsVideoLoading(Boolean(hasCurrentLecture && !isPdfLecture && lectureStreamUrl));
  }, [currentLecture?._id, hasCurrentLecture, isPdfLecture, lectureStreamUrl, retryCount]);

  useEffect(() => {
    if (!isMobileLessonsOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMobileLessonsOpen]);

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

  const startEditingLectureTitle = (lecture) => {
    setEditingLectureId(String(lecture._id));
    setLectureTitleDraft(lecture.title || "");
  };

  const handleLectureTitleSave = async (event, lectureId) => {
    event.preventDefault();
    const title = lectureTitleDraft.trim();
    if (!title || isLectureTitleSaving) return;
    setIsLectureTitleSaving(true);
    const result = await dispatch(updateCourseLectureTitle({ courseId, lectureId, title }));
    setIsLectureTitleSaving(false);
    if (result.meta.requestStatus === "fulfilled") {
      setEditingLectureId("");
      setLectureTitleDraft("");
    }
  };

  const startEditingResource = (resource) => {
    setEditingResourceId(String(resource._id));
    setResourceTitleDraft(resource.title || "");
    setResourceUrlDraft(resource.url || "");
  };

  const handleResourceSave = async (event, resource) => {
    event.preventDefault();
    if (isResourceSaving) return;
    setIsResourceSaving(true);
    const result = await dispatch(updateCourseLectureResource({
      courseId,
      lectureId: resource.lectureId,
      resourceId: resource._id,
      title: resourceTitleDraft,
      url: resourceUrlDraft,
    }));
    setIsResourceSaving(false);
    if (result.meta.requestStatus === "fulfilled") {
      setEditingResourceId("");
      setResourceTitleDraft("");
      setResourceUrlDraft("");
    }
  };

  const savePlaybackPosition = (videoElement = videoRef.current) => {
    if (!playbackStorageKey || !videoElement || !Number.isFinite(videoElement.currentTime)) return;

    const currentSecond = Math.floor(videoElement.currentTime);
    if (currentSecond < 1 || (videoElement.duration && currentSecond >= videoElement.duration - 1)) return;

    try {
      window.localStorage.setItem(playbackStorageKey, String(currentSecond));
      lastSavedSecond.current = currentSecond;
    } catch {
      // Playback continues when browser storage is unavailable.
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
    } catch {
      // Resume playback is optional when browser storage is unavailable.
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
      } catch {
        // Ignore storage cleanup failures.
      }
    }
    setPlaybackTime(videoDuration);
    lastSavedSecond.current = 0;
  };

  const handleVideoRetry = () => {
    setHasVideoError(false);
    setVideoErrorMessage("");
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
      setStudyTab("overview");
      goToLesson(lectureIndex);
    }
  };

  const goToLesson = (lessonIndex) => {
    if (lessonIndex < 0 || lessonIndex >= lectures.length) return;
    savePlaybackPosition();
    setCurrentVideoIndex(lessonIndex);
    setIsMobileLessonsOpen(false);
  };

  const getLectureLoadMessage = () => {
    if (lectureError?.status === 401) return "Your sign-in session may have expired. Sign in again to continue.";
    if (lectureError?.status === 403) return "This course is not available for this account.";
    return lectureError?.message || "Course lessons could not be loaded. Please try again.";
  };

  const handleCreateDiscussion = async (event) => {
    event.preventDefault();
    if (!discussionDraft.trim() || !currentLecture?._id) return;
    const result = await dispatch(createDiscussion({ courseId, lectureId: currentLecture._id, text: discussionDraft }));
    if (result.meta.requestStatus === "fulfilled") setDiscussionDraft("");
  };

  const handleReply = async (event, discussionId) => {
    event.preventDefault();
    const text = replyDrafts[discussionId] || "";
    if (!text.trim()) return;
    const result = await dispatch(replyToDiscussion({ discussionId, text }));
    if (result.meta.requestStatus === "fulfilled") {
      setReplyDrafts((drafts) => ({ ...drafts, [discussionId]: "" }));
    }
  };

  const handleCreateQuiz = async (event) => {
    event.preventDefault();
    let payload;
    if (quizInputMode === "json" && !editingQuizId) {
      try {
        const parsed = JSON.parse(quizJsonDraft);
        const questions = (Array.isArray(parsed?.questions) ? parsed.questions : []).map(normalizeQuizQuestionDraft);
        payload = { title: parsed?.title, questions, maxAttempts: Number(parsed?.maxAttempts ?? 0) };
      } catch {
        setQuizFormError("Paste valid quiz JSON before saving.");
        return;
      }
    } else {
      payload = {
        title: quizTitleDraft,
        questions: quizQuestionDrafts,
        maxAttempts: Number(quizMaxAttemptsDraft),
      };
    }
    const validQuestions = Array.isArray(payload.questions) && payload.questions.length > 0 && payload.questions.every((question) =>
      question && typeof question.prompt === "string" && question.prompt.trim() &&
      Array.isArray(question.options) && question.options.length >= 2 && question.options.length <= 6 &&
      question.options.every((option) => typeof option === "string" && option.trim()) &&
      Number.isInteger(question.correctOption) && question.correctOption >= 0 && question.correctOption < question.options.length
    );
    if (typeof payload.title !== "string" || !payload.title.trim() || !validQuestions || !Number.isInteger(payload.maxAttempts) || payload.maxAttempts < 0 || payload.maxAttempts > 100 || !currentLecture?._id) {
      setQuizFormError("Add a title, valid questions with a correct option, and a max-attempt value from 0 to 100.");
      return;
    }
    setQuizFormError("");
    const request = {
      courseId,
      lectureId: currentLecture._id,
      title: payload.title.trim(),
      questions: payload.questions,
      maxAttempts: payload.maxAttempts,
    };
    const result = editingQuizId
      ? await dispatch(updateQuiz({ quizId: editingQuizId, ...request }))
      : await dispatch(createQuiz(request));
    if (result.meta.requestStatus === "fulfilled") {
      setQuizTitleDraft("");
      setQuizMaxAttemptsDraft(0);
      setQuizQuestionDrafts([createEmptyQuestion()]);
      setQuizJsonDraft("");
      setEditingQuizId("");
    }
  };

  const startEditingQuiz = (quiz) => {
    setQuizInputMode("form");
    setEditingQuizId(String(quiz._id));
    setQuizTitleDraft(quiz.title || "");
    setQuizMaxAttemptsDraft(quiz.maxAttempts || 0);
    setQuizQuestionDrafts(quiz.questions.map((question) => ({
      ...question,
      options: [...question.options],
      correctOption: Number.isInteger(question.correctOption) ? question.correctOption : 0,
      explanation: question.explanation || "",
    })));
    setQuizFormError("");
  };

  const handleQuizJsonUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setQuizJsonDraft(await file.text());
      setQuizFormError("");
    } catch {
      setQuizFormError("Could not read that JSON file.");
    }
    event.target.value = "";
  };

  const handleQuizAnswer = (quizId, questionIndex, optionIndex) => {
    setQuizAnswers((answers) => ({
      ...answers,
      [quizId]: { ...(answers[quizId] || {}), [questionIndex]: optionIndex },
    }));
  };

  const handleSubmitQuiz = async (event, quiz) => {
    event.preventDefault();
    const answers = quiz.questions.map((_, index) => quizAnswers[quiz._id]?.[index]);
    if (answers.some((answer) => !Number.isInteger(answer))) return;
    const result = await dispatch(submitQuizAttempt({ quizId: quiz._id, answers }));
    if (result.meta.requestStatus === "fulfilled") {
      setQuizAnswers((previousAnswers) => {
        const nextAnswers = { ...previousAnswers };
        delete nextAnswers[quiz._id];
        return nextAnswers;
      });
    }
  };

  return (
    <Layout>
      <main className="min-h-[90vh] w-full bg-[#080b12] px-4 py-5 text-white lg:px-6">
        <div className="flex w-full flex-col gap-5">
          <a href="#lesson-player" className="sr-only rounded-md bg-blue-600 px-4 py-2 text-white focus:not-sr-only focus:self-start">
            Skip to lesson player
          </a>
          <header className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-800 pb-4">
            <div className="min-w-0">
              <h1 className="break-words text-xl font-bold text-white sm:text-2xl">{courseDetails?.title}</h1>
            </div>
            <p className="text-sm text-slate-400">{lectures.length} {lectures.length === 1 ? "lecture" : "lectures"}</p>
          </header>

          <div className={"grid w-full items-start gap-5 " + (isSidebarCollapsed ? "md:grid-cols-[3.5rem_minmax(0,1fr)]" : "md:grid-cols-[18.75rem_minmax(0,1fr)]")}>
            {isMobileLessonsOpen && <button type="button" onClick={() => setIsMobileLessonsOpen(false)} aria-label="Close lesson list" className="fixed inset-0 z-40 bg-black/70 md:hidden" />}
            <aside id="course-lessons-panel" role={isMobileLessonsOpen ? "dialog" : "complementary"} aria-label="Course lessons" aria-modal={isMobileLessonsOpen ? true : undefined} className={"min-w-0 rounded-xl border border-white/10 bg-[#111720] p-3 " + (isMobileLessonsOpen ? "fixed inset-y-0 left-0 z-50 flex h-dvh w-[88vw] max-w-xs flex-col overflow-hidden shadow-2xl" : "hidden") + " md:sticky md:top-4 md:order-1 md:z-auto md:flex md:h-[calc(100dvh-2rem)] md:max-h-[calc(100dvh-2rem)] md:w-auto md:flex-col md:overflow-hidden md:shadow-none"}>
              <div className="flex items-center justify-between gap-2">
                <span className="sr-only">Lesson navigation</span>
                <button type="button" onClick={() => setIsMobileLessonsOpen(false)} aria-label="Close lesson list" className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-slate-700 text-blue-300 md:hidden">
                  <FiX aria-hidden="true" />
                </button>
                <button type="button" onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} aria-expanded={!isSidebarCollapsed} aria-label={isSidebarCollapsed ? "Expand lessons" : "Collapse lessons"} className="hidden min-h-10 min-w-10 items-center justify-center rounded-md border border-slate-700 text-blue-300 md:inline-flex">
                  {isSidebarCollapsed ? <FiChevronRight /> : <FiChevronLeft />}
                </button>
              </div>
              {(isMobileLessonsOpen || !isSidebarCollapsed) && <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4">
                <div><p className="text-xs text-slate-300">{courseProgressPercent}% complete</p><div className="mt-2 h-1.5 rounded-full bg-slate-800" role="progressbar" aria-label="Course completion" aria-valuenow={courseProgressPercent} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-blue-600" style={{ width: courseProgressPercent + "%" }} /></div></div>
                <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-slate-200">Course lessons ({completedLessons}/{lectures.length})</h3>{role === "ADMIN" && <button type="button" onClick={() => navigate("/course/addlecture", { state: { ...courseDetails } })} className={`inline-flex min-h-9 items-center gap-1.5 rounded-md border border-blue-500/60 bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm shadow-blue-950/40 transition hover:border-blue-300 hover:bg-blue-500 ${keyboardFocusStyles}`}><FiPlus aria-hidden="true" /> Add lesson</button>}</div>
                <ol className="lesson-list-scroll min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain pr-1">
                  {lectureStatus === "loading" && <li className="text-sm text-slate-400">Loading lessons...</li>}
                  {lectureStatus === "failed" && <li role="alert" className="text-sm text-red-300">{getLectureLoadMessage()}</li>}
                  {filteredLectures.map((lecture) => {
                    const index = lectures.findIndex((item) => String(item._id) === String(lecture._id));
                    const complete = completedLectureIds.includes(String(lecture._id));
                    const isEditingTitle = editingLectureId === String(lecture._id);
                    return (
                      <li key={lecture._id} className="space-y-1">
                        <div className={"rounded-md border-l-2 " + (index === currentVideoIndex ? "border-blue-600 bg-[#080b12]" : "border-transparent hover:bg-slate-800")}>
                          <button type="button" onClick={() => goToLesson(index)} aria-current={index === currentVideoIndex ? "true" : undefined} className="flex w-full items-start gap-3 p-3 text-left focus-visible:ring-2 focus-visible:ring-blue-400">
                            <span className="text-xs text-blue-300">{complete ? <FiCheck /> : index + 1}</span>
                            <span className="min-w-0"><span className="block break-words text-sm text-slate-100">{lecture.title}</span><span className="text-xs text-slate-400">{complete ? "Completed" : lecture.fileType === "pdf" ? "PDF" : "Video"}</span></span>
                          </button>
                          {role === "ADMIN" && <div className="flex flex-wrap items-center gap-2 px-3 pb-3 pl-8"><button type="button" onClick={() => startEditingLectureTitle(lecture)} aria-label={`Edit title for ${lecture.title}`} className={`inline-flex min-h-8 items-center gap-1.5 rounded-md border border-blue-400/30 bg-blue-500/10 px-2.5 text-xs font-medium text-blue-200 transition hover:border-blue-400/70 hover:bg-blue-500/20 ${keyboardFocusStyles}`}><FiEdit2 aria-hidden="true" /> Edit title</button><button type="button" onClick={() => handleLectureDelete(lecture._id)} className={`inline-flex min-h-8 items-center rounded-md border border-rose-400/30 bg-rose-500/10 px-2.5 text-xs font-medium text-rose-200 transition hover:border-rose-400/70 hover:bg-rose-500/20 ${keyboardFocusStyles}`}>Delete</button></div>}
                        </div>
                        {role === "ADMIN" && isEditingTitle && <form onSubmit={(event) => handleLectureTitleSave(event, lecture._id)} className="space-y-2 rounded-md border border-blue-900/50 bg-slate-900/60 p-2"><label className="block text-xs text-slate-300">Lesson title<input autoFocus value={lectureTitleDraft} onChange={(event) => setLectureTitleDraft(event.target.value)} maxLength={200} required className="mt-1 min-h-9 w-full rounded-md border border-slate-700 bg-[#080b12] px-2 text-sm text-white outline-none focus:border-blue-500" /></label><div className="flex justify-end gap-2"><button type="button" onClick={() => { setEditingLectureId(""); setLectureTitleDraft(""); }} className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-300">Cancel</button><button type="submit" disabled={isLectureTitleSaving || !lectureTitleDraft.trim()} className="rounded-md bg-blue-600 px-2 py-1 text-xs font-semibold text-white disabled:opacity-50">{isLectureTitleSaving ? "Saving…" : "Save title"}</button></div></form>}
                      </li>
                    );
                  })}
                  {lectureStatus === "succeeded" && filteredLectures.length === 0 && <li className="text-sm text-slate-400">No matching lessons.</li>}
                </ol>
              </div>}
            </aside>
            <div className="order-1 w-full min-w-0 max-w-[1200px] space-y-5 md:order-2">
            <button
              type="button"
              onClick={() => setIsMobileLessonsOpen(true)}
              aria-expanded={isMobileLessonsOpen}
              aria-controls="course-lessons-panel"
              className={`flex min-h-12 w-full items-center justify-between rounded-lg border border-slate-700 bg-[#111720] px-4 text-left text-sm font-semibold text-slate-100 hover:border-blue-500 md:hidden ${keyboardFocusStyles}`}
            >
              <span className="flex min-w-0 items-center gap-3"><FiBookOpen className="shrink-0 text-blue-300" aria-hidden="true" /><span className="truncate">Lessons · {currentVideoIndex + 1} of {lectures.length}{currentLecture?.title ? ` · ${currentLecture.title}` : ""}</span></span>
              <FiChevronRight className="ml-2 shrink-0 text-blue-300" aria-hidden="true" />
            </button>
            <section id="lesson-player" tabIndex={-1} className="min-w-0 space-y-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400" aria-label="Current lesson player">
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
                    playsInline
                    disablePictureInPicture
                    controlsList="nodownload"
                    aria-label={`Video lesson: ${currentLecture?.title || "Current lesson"}`}
                    onLoadStart={() => setIsVideoLoading(true)}
                    onLoadedMetadata={handleVideoMetadataLoaded}
                    onCanPlay={() => setIsVideoLoading(false)}
                    onTimeUpdate={handleVideoTimeUpdate}
                    onPause={(event) => savePlaybackPosition(event.currentTarget)}
                    onEnded={handleVideoEnded}
                    onError={(event) => {
                      setIsVideoLoading(false);
                      setHasVideoError(true);
                      const videoError = event.currentTarget.error;
                      setVideoErrorMessage(
                        videoError?.code === 4
                          ? "This video format or stream is not supported by your browser."
                          : "The video stream could not be loaded. Check your connection and try again."
                      );
                    }}
                  />
                  {!hasVideoError && (
                    <a
                      href={getLectureDownloadUrl(currentLecture)}
                      aria-label="Download video"
                      title="Download video"
                      className={`absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-blue-600 ${keyboardFocusStyles}`}
                    >
                      <FiDownload className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  {isVideoLoading && !hasVideoError && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/60 text-sm text-slate-200" role="status" aria-live="polite">Loading lesson video...</div>
                  )}
                  {hasVideoError && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#080b12]/95 p-6 text-center" role="alert">
                      <p className="max-w-sm text-sm leading-6 text-slate-300">{videoErrorMessage || "We could not play this lesson. Check your connection and try again."}</p>
                      <button type="button" onClick={handleVideoRetry} className={`inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 ${keyboardFocusStyles}`}>
                        <FiRefreshCw aria-hidden="true" /> Retry video
                      </button>
                    </div>
                  )}
                </div>
              )}

              {currentLecture && (
                <div className="flex flex-wrap items-start justify-between gap-4 border-t border-slate-800 pt-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-blue-300">
                      {isPdfLecture ? "PDF lesson" : "Video lesson"} · Lesson {currentVideoIndex + 1} of {lectures.length}
                      {!isPdfLecture && videoDuration > 0 && ` · ${formatDuration(videoDuration)}`}
                      {isPdfLecture && " · PDF"}
                    </p>
                    <h2 className="mt-2 truncate text-2xl font-bold tracking-tight text-white sm:text-3xl" title={currentLecture.title}>{currentLecture.title}</h2>
                    {resumeMessage && <p className="mt-1 text-xs text-slate-400" role="status">{resumeMessage}</p>}
                    {!isPdfLecture && videoDuration > 0 && !hasVideoError && (
                      <p className="mt-1 text-xs text-slate-400" aria-live="off">{formatDuration(playbackTime)} / {formatDuration(videoDuration)}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleLessonCompletion}
                    aria-pressed={isCurrentLessonComplete}
                    className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${isCurrentLessonComplete ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20" : "border-slate-700 text-slate-200 hover:border-blue-500 hover:text-white"} ${keyboardFocusStyles}`}
                  >
                    <FiCheckCircle aria-hidden="true" />
                    {isCurrentLessonComplete ? "Mark as incomplete" : "Mark lesson complete"}
                  </button>
                </div>
              )}





            </section>

            <section className="h-fit min-w-0">

              <><nav className="mb-4 flex gap-5 overflow-x-auto border-b border-slate-700" aria-label="Study tools">
                {[
                  ["practice", "Practice"],
                  ["bookmarks", "Bookmarks"],
                  ["resources", "Resources"],
                  ["notes", "Notes"],
                  ["discussions", "Discussions"],
                  ["overview", "Overview"],
                ].map(([tabId, tabLabel]) => (
                  <button
                    key={tabId}
                    type="button"
                    onClick={() => setStudyTab(tabId)}
                    aria-pressed={studyTab === tabId}
                    className={`min-h-12 shrink-0 border-b-2 px-1 text-sm font-semibold transition ${studyTab === tabId ? "border-red-500 text-white" : "border-transparent text-slate-400 hover:text-white"} ${keyboardFocusStyles}`}
                  >
                    {tabLabel}
                  </button>
                ))}
              </nav>
              {currentLecture && studyTab === "notes" && (
                <section className="rounded-lg border border-slate-800 bg-[#080b12] p-4" aria-labelledby="lesson-notes-heading">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 id="lesson-notes-heading" className="font-semibold text-slate-100">My notes</h3>
                      <p className="mt-1 text-xs text-slate-400">Private to your account and saved for this lesson.</p>
                    </div>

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
              {studyTab === "lessons" && (
                <div className="mb-3 flex flex-col gap-2 sm:flex-row">
                  <label className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-slate-700 bg-[#080b12] px-3 text-slate-400 focus-within:border-blue-500">
                    <FiSearch aria-hidden="true" />
                    <input
                      type="search"
                      value={lessonSearch}
                      onChange={(event) => setLessonSearch(event.target.value)}
                      placeholder="Search lessons" aria-label="Search lessons"
                      className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-blue-400"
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
              <ol className="space-y-2 lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto lg:pr-1" aria-label={`Course ${studyTab}`}>
                {studyTab === "overview" && <li className="text-sm leading-6 text-slate-300">{currentLecture?.description || "No description provided for this lesson."}</li>}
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
                      <button type="button" onClick={() => goToLesson(index)} aria-current={currentVideoIndex === index ? "true" : undefined} className={`flex min-h-11 min-w-0 flex-1 items-start gap-3 text-left ${keyboardFocusStyles}`}>
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${completedLectureIds.includes(String(lecture._id)) ? "bg-emerald-500/15 text-emerald-300" : currentVideoIndex === index ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300"}`}>
                          {completedLectureIds.includes(String(lecture._id)) ? <FiCheck aria-hidden="true" /> : index + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block break-words text-sm leading-5 text-slate-200">{lecture.title}</span>
                          <span className="mt-1 block text-xs text-slate-400">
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
                {studyTab === "bookmarks" && currentLecture && (
                  <li className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 p-3">
                    <span className="text-sm font-medium text-slate-200">Current lesson: {currentLecture.title}</span>
                    <button
                      type="button"
                      onClick={handleToggleBookmark}
                      aria-pressed={isCurrentLessonBookmarked}
                      className={`inline-flex min-h-9 items-center gap-2 rounded-md border px-3 text-sm font-semibold transition ${isCurrentLessonBookmarked ? "border-blue-500/50 bg-blue-500/10 text-blue-200" : "border-slate-700 text-slate-300 hover:border-blue-500 hover:text-white"} ${keyboardFocusStyles}`}
                    >
                      <FiBookmark aria-hidden="true" />
                      {isCurrentLessonBookmarked ? "Bookmarked" : "Bookmark lesson"}
                    </button>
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
                    <div className="rounded-lg border border-slate-800 p-3 text-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <a href={resource.url} target="_blank" rel="noreferrer" className={`min-w-0 flex-1 rounded-md transition hover:text-white ${keyboardFocusStyles}`}>
                          <span className="block break-words font-medium text-blue-300">{resource.title}</span>
                          <span className="mt-1 block break-all text-xs text-slate-400">{resource.url}</span>
                          <span className="mt-1 block text-xs text-slate-500">Lesson: {resource.lectureTitle}</span>
                        </a>
                        {role === "ADMIN" && <button type="button" onClick={() => startEditingResource(resource)} className={`shrink-0 rounded-md border border-slate-700 px-3 py-2 text-xs font-semibold text-blue-300 hover:border-blue-500 ${keyboardFocusStyles}`}><FiEdit2 aria-hidden="true" className="mr-1 inline" />Edit resource</button>}
                      </div>
                      {role === "ADMIN" && editingResourceId === String(resource._id) && <form onSubmit={(event) => handleResourceSave(event, resource)} className="mt-3 grid gap-2 rounded-md border border-blue-900/50 bg-slate-900/60 p-3">
                        <label className="block text-xs text-slate-300">Resource title<input value={resourceTitleDraft} onChange={(event) => setResourceTitleDraft(event.target.value)} maxLength={200} required className="mt-1 min-h-10 w-full rounded-md border border-slate-700 bg-[#080b12] px-3 text-sm text-white outline-none focus:border-blue-500" /></label>
                        <label className="block text-xs text-slate-300">Resource URL<input type="url" value={resourceUrlDraft} onChange={(event) => setResourceUrlDraft(event.target.value)} required className="mt-1 min-h-10 w-full rounded-md border border-slate-700 bg-[#080b12] px-3 text-sm text-white outline-none focus:border-blue-500" /></label>
                        <div className="flex justify-end gap-2"><button type="button" onClick={() => setEditingResourceId("")} className="rounded-md border border-slate-700 px-3 py-2 text-xs text-slate-300">Cancel</button><button type="submit" disabled={isResourceSaving || !resourceTitleDraft.trim() || !resourceUrlDraft.trim()} className="rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{isResourceSaving ? "Saving…" : "Save resource"}</button></div>
                      </form>}
                    </div>
                  </li>
                ))}
                {studyTab === "resources" && lectureResources.length === 0 && (
                  <li className="rounded-lg border border-dashed border-slate-700 p-5 text-center text-sm text-slate-400">No resources have been added to these lessons yet.</li>
                )}
                {(studyTab === "practice" || studyTab === "discussions") && (
                  <li className="space-y-4">
                    {practice.status === "loading" && <p className="rounded-lg border border-slate-800 p-3 text-sm text-slate-400" role="status">Loading quizzes and discussions…</p>}
                    {practice.status === "failed" && <p className="rounded-lg border border-red-900/60 bg-red-950/20 p-3 text-sm text-red-200" role="alert">{practice.error || "Practice content could not be loaded."}</p>}
                    {practice.actionError && <p className="rounded-lg border border-red-900/60 bg-red-950/20 p-3 text-sm text-red-200" role="alert">{practice.actionError}</p>}

                    {studyTab === "practice" && <section className="space-y-3" aria-labelledby="lesson-quizzes-heading">
                      <h3 id="lesson-quizzes-heading" className="flex items-center gap-2 font-semibold text-white"><FiTarget aria-hidden="true" /> Quizzes</h3>
                      {practice.status === "succeeded" && practice.quizzes.length === 0 && role !== "ADMIN" && <p className="text-sm text-slate-400">There are no quizzes for this lesson yet.</p>}
                      {practice.quizzes.map((quiz) => {
                        const latestAttempt = practice.latestAttemptByQuiz[quiz._id];
                        const selectedAnswers = quizAnswers[quiz._id] || {};
                        const attemptSummary = quiz.attemptSummary || { attemptsUsed: 0, bestScore: 0, latestScore: null, total: quiz.questions.length };
                        const hasReachedAttemptLimit = quiz.maxAttempts > 0 && attemptSummary.attemptsUsed >= quiz.maxAttempts;
                        return (
                          <article key={quiz._id} className="space-y-3 rounded-lg border border-slate-800 bg-[#080b12] p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="font-medium text-slate-100">{quiz.title}</h4>
                              <div className="flex items-center gap-3">
                                <span className="text-xs text-slate-400">{quiz.questions.length} {quiz.questions.length === 1 ? "question" : "questions"}</span>
                                {role === "ADMIN" && <button type="button" onClick={() => startEditingQuiz(quiz)} className={`rounded-md border border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-blue-300 hover:border-blue-500 ${keyboardFocusStyles}`}>Edit quiz</button>}
                              </div>
                            </div>
                            <p className="text-xs text-slate-400">{quiz.maxAttempts > 0 ? `${attemptSummary.attemptsUsed} of ${quiz.maxAttempts} attempts used · ${attemptSummary.remainingAttempts ?? Math.max(quiz.maxAttempts - attemptSummary.attemptsUsed, 0)} remaining` : `${attemptSummary.attemptsUsed} attempts · Unlimited`}</p>
                            {attemptSummary.attemptsUsed > 0 && <div className="flex flex-wrap gap-x-5 gap-y-1 rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs text-slate-300"><span>Latest: {attemptSummary.latestScore ?? latestAttempt?.score} / {attemptSummary.total || latestAttempt?.total}</span><span>Best: {attemptSummary.bestScore} / {attemptSummary.total || latestAttempt?.total}</span></div>}
                            <form onSubmit={(event) => handleSubmitQuiz(event, quiz)} className="space-y-4">
                              {quiz.questions.map((question, questionIndex) => (
                                <fieldset key={`${quiz._id}-${questionIndex}`} className="space-y-2">
                                  <legend className="text-sm font-medium leading-5 text-slate-200">{questionIndex + 1}. {question.prompt}</legend>
                                  {question.options.map((option, optionIndex) => (
                                    <label key={`${optionIndex}-${option}`} className="flex cursor-pointer items-start gap-2 rounded-md border border-slate-800 p-2 text-sm text-slate-300 hover:border-slate-600">
                                      <input type="radio" name={`${quiz._id}-${questionIndex}`} checked={selectedAnswers[questionIndex] === optionIndex} onChange={() => handleQuizAnswer(quiz._id, questionIndex, optionIndex)} className="mt-1 accent-blue-500" />
                                      <span>{option}</span>
                                    </label>
                                  ))}
                                </fieldset>
                              ))}
                              <button type="submit" disabled={hasReachedAttemptLimit || quiz.questions.some((_, index) => !Number.isInteger(selectedAnswers[index]))} className={`min-h-10 w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${keyboardFocusStyles}`}>{hasReachedAttemptLimit ? "Attempt limit reached" : "Submit answers"}</button>
                            </form>
                            {role !== "ADMIN" && <button type="button" onClick={() => dispatch(getMyQuizAttempts(quiz._id))} className={`text-xs font-medium text-blue-300 hover:text-white ${keyboardFocusStyles}`}>View my previous attempts</button>}
                            {latestAttempt && (
                              <div className="space-y-2 rounded-md border border-blue-900/60 bg-blue-950/20 p-3" aria-live="polite">
                                <p className="text-sm font-semibold text-slate-100">Latest score: {latestAttempt.score} / {latestAttempt.total}</p>
                                {latestAttempt.feedback?.map((answerFeedback, index) => (
                                  <p key={index} className="text-xs leading-5 text-slate-300">Question {index + 1}: {answerFeedback.correct ? "Correct" : "Review this answer"}{answerFeedback.explanation ? ` — ${answerFeedback.explanation}` : ""}</p>
                                ))}
                              </div>
                            )}
                            {(practice.attemptsByQuiz[quiz._id] || []).length > 0 && (
                              <details className="text-xs text-slate-400">
                                <summary className="cursor-pointer py-1 font-medium text-slate-300">Attempt history ({practice.attemptsByQuiz[quiz._id].length})</summary>
                                <ul className="mt-2 space-y-1">
                                  {practice.attemptsByQuiz[quiz._id].map((attempt) => <li key={attempt._id}>{attempt.createdAt ? new Date(attempt.createdAt).toLocaleString() : "Attempt"} · {attempt.score}/{attempt.total}</li>)}
                                </ul>
                              </details>
                            )}
                          </article>
                        );
                      })}
                      {role === "ADMIN" && (
                        <form onSubmit={handleCreateQuiz} className="space-y-3 rounded-lg border border-slate-800 bg-[#080b12] p-3">
                          <div className="flex flex-wrap items-center justify-between gap-3"><h4 className="font-medium text-slate-100">{editingQuizId ? "Edit lesson quiz" : "Add a lesson quiz"}</h4>{editingQuizId && <button type="button" onClick={() => { setEditingQuizId(""); setQuizTitleDraft(""); setQuizMaxAttemptsDraft(0); setQuizQuestionDrafts([createEmptyQuestion()]); setQuizFormError(""); }} className={`text-xs text-slate-400 hover:text-white ${keyboardFocusStyles}`}>Cancel edit</button>}</div>
                          {!editingQuizId && <div className="flex gap-2 rounded-lg border border-slate-800 bg-[#0d1119] p-1"><button type="button" onClick={() => setQuizInputMode("form")} aria-pressed={quizInputMode === "form"} className={`min-h-9 flex-1 rounded-md px-3 text-xs font-semibold ${quizInputMode === "form" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}>Question form</button><button type="button" onClick={() => setQuizInputMode("json")} aria-pressed={quizInputMode === "json"} className={`min-h-9 flex-1 rounded-md px-3 text-xs font-semibold ${quizInputMode === "json" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}>Bulk JSON</button></div>}
                          {quizInputMode === "form" || editingQuizId ? <>
                          <input value={quizTitleDraft} onChange={(event) => setQuizTitleDraft(event.target.value)} maxLength={120} required placeholder="Quiz title" aria-label="Quiz title" className="min-h-10 w-full rounded-md border border-slate-700 bg-[#0d1119] px-3 text-sm text-white outline-none focus:border-blue-500" />
                          <label className="block space-y-1 text-xs text-slate-400">Maximum attempts <input type="number" min="0" max="100" step="1" value={quizMaxAttemptsDraft} onChange={(event) => setQuizMaxAttemptsDraft(event.target.value)} className="min-h-10 w-full rounded-md border border-slate-700 bg-[#0d1119] px-3 text-sm text-white outline-none focus:border-blue-500" /><span>Enter 0 for unlimited attempts.</span></label>
                          {quizQuestionDrafts.map((question, questionIndex) => (
                            <fieldset key={questionIndex} className="space-y-2 rounded-md border border-slate-800 p-3">
                              <legend className="px-1"><span className="text-xs font-semibold text-slate-400">Question {questionIndex + 1}</span><button type="button" disabled={quizQuestionDrafts.length <= 1} onClick={() => setQuizQuestionDrafts((items) => items.filter((_, index) => index !== questionIndex))} className={`ml-3 inline-flex items-center gap-1 text-xs text-red-300 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-40 ${keyboardFocusStyles}`}><FiTrash2 aria-hidden="true" /> Remove</button></legend>
                              <input value={question.prompt} onChange={(event) => setQuizQuestionDrafts((items) => items.map((item, index) => index === questionIndex ? { ...item, prompt: event.target.value } : item))} maxLength={2000} required placeholder="Write the question" aria-label={`Question ${questionIndex + 1}`} className="min-h-10 w-full rounded-md border border-slate-700 bg-[#0d1119] px-3 text-sm text-white outline-none focus:border-blue-500" />
                              {question.options.map((option, optionIndex) => (
                                <div key={optionIndex} className="flex items-center gap-2">
                                  <input type="radio" name={`correct-${questionIndex}`} checked={question.correctOption === optionIndex} onChange={() => setQuizQuestionDrafts((items) => items.map((item, index) => index === questionIndex ? { ...item, correctOption: optionIndex } : item))} aria-label={`Mark option ${optionIndex + 1} correct`} className="accent-blue-500" />
                                  <input value={option} onChange={(event) => setQuizQuestionDrafts((items) => items.map((item, index) => index === questionIndex ? { ...item, options: item.options.map((value, answerIndex) => answerIndex === optionIndex ? event.target.value : value) } : item))} maxLength={500} required placeholder={`Answer option ${optionIndex + 1}`} aria-label={`Question ${questionIndex + 1}, answer ${optionIndex + 1}`} className="min-h-9 min-w-0 flex-1 rounded-md border border-slate-700 bg-[#0d1119] px-3 text-sm text-white outline-none focus:border-blue-500" />
                                </div>
                              ))}
                              <input value={question.explanation} onChange={(event) => setQuizQuestionDrafts((items) => items.map((item, index) => index === questionIndex ? { ...item, explanation: event.target.value } : item))} maxLength={2000} placeholder="Optional answer explanation" aria-label={`Question ${questionIndex + 1} explanation`} className="min-h-9 w-full rounded-md border border-slate-700 bg-[#0d1119] px-3 text-sm text-white outline-none focus:border-blue-500" />
                            </fieldset>
                          ))}
                          <button type="button" onClick={() => setQuizQuestionDrafts((items) => [...items, createEmptyQuestion()])} className={`inline-flex min-h-9 items-center gap-2 rounded-md border border-slate-700 px-3 text-sm text-slate-200 hover:border-blue-500 ${keyboardFocusStyles}`}><FiPlus aria-hidden="true" /> Add question</button>
                          </> : <div className="space-y-2"><p className="text-xs leading-5 text-slate-400">Paste a quiz object with <code>title</code>, <code>maxAttempts</code> (0 = unlimited), and <code>questions</code>. Correct answer can use <code>correctOption</code> or <code>correctOptionIndex</code> (zero-based).</p><label className="block text-xs font-medium text-slate-300">Upload JSON file<input type="file" accept=".json,application/json" onChange={handleQuizJsonUpload} className="mt-1 block w-full text-xs text-slate-400 file:mr-3 file:rounded-md file:border file:border-slate-700 file:bg-slate-900 file:px-3 file:py-2 file:text-slate-200" /></label><textarea value={quizJsonDraft} onChange={(event) => { setQuizJsonDraft(event.target.value); setQuizFormError(""); }} rows={12} required={quizInputMode === "json"} placeholder={'{\n  "title": "JavaScript Basics",\n  "maxAttempts": 0,\n  "questions": [\n    {\n      "prompt": "What does const declare?",\n      "options": ["A constant binding", "A function", "A loop"],\n      "correctOption": 0,\n      "explanation": "The binding cannot be reassigned."\n    }\n  ]\n}'} aria-label="Quiz JSON" className="w-full rounded-md border border-slate-700 bg-[#0d1119] p-3 font-mono text-xs leading-5 text-white outline-none focus:border-blue-500" /></div>}
                          {quizFormError && <p role="alert" className="text-xs text-red-300">{quizFormError}</p>}
                          <button type="submit" disabled={practice.actionStatus === "loading"} className={`min-h-10 w-full rounded-md bg-blue-600 px-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60 ${keyboardFocusStyles}`}>{practice.actionStatus === "loading" ? "Saving quiz…" : editingQuizId ? "Save quiz changes" : "Save quiz"}</button>
                        </form>
                      )}
                    </section>}

                    {studyTab === "discussions" && <section className="space-y-3" aria-labelledby="lesson-discussions-heading">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 id="lesson-discussions-heading" className="flex items-center gap-2 font-semibold text-white"><FiMessageCircle aria-hidden="true" /> Lesson discussion</h3>
                        <select value={discussionSort} onChange={(event) => setDiscussionSort(event.target.value)} aria-label="Sort discussion" className="min-h-9 rounded-md border border-slate-700 bg-[#080b12] px-2 text-xs text-slate-200 outline-none focus:border-blue-500"><option value="latest">Newest first</option><option value="oldest">Oldest first</option></select>
                      </div>
                      <form onSubmit={handleCreateDiscussion} className="space-y-2">
                        <textarea value={discussionDraft} onChange={(event) => setDiscussionDraft(event.target.value)} maxLength={5000} rows={3} placeholder="Ask a question about this lesson" aria-label="Write a discussion question" className="w-full rounded-md border border-slate-700 bg-[#080b12] p-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500" />
                        <button type="submit" disabled={!discussionDraft.trim()} className={`inline-flex min-h-9 items-center gap-2 rounded-md bg-blue-600 px-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 ${keyboardFocusStyles}`}><FiSend aria-hidden="true" /> Post question</button>
                      </form>
                      {practice.status === "succeeded" && practice.discussions.length === 0 && <p className="rounded-lg border border-dashed border-slate-700 p-4 text-center text-sm text-slate-400">No questions yet. Start the discussion for this lesson.</p>}
                      <div className="space-y-3">
                        {practice.discussions.map((discussion) => (
                          <article key={discussion._id} className="space-y-3 rounded-lg border border-slate-800 bg-[#080b12] p-3">
                            <div>
                              <p className="text-xs font-medium text-blue-300">{discussion.userId?.fullName || "Learner"} <time className="font-normal text-slate-500" dateTime={discussion.createdAt}>{discussion.createdAt ? new Date(discussion.createdAt).toLocaleString() : ""}</time></p>
                              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-5 text-slate-200">{discussion.text}</p>
                            </div>
                            {discussion.replies?.map((reply) => <div key={reply._id} className="ml-3 border-l border-slate-700 pl-3"><p className="text-xs font-medium text-slate-400">{reply.userId?.fullName || "Learner"}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-300">{reply.text}</p></div>)}
                            <form onSubmit={(event) => handleReply(event, discussion._id)} className="flex gap-2">
                              <input value={replyDrafts[discussion._id] || ""} onChange={(event) => setReplyDrafts((drafts) => ({ ...drafts, [discussion._id]: event.target.value }))} maxLength={5000} placeholder="Write a reply" aria-label="Write a reply" className="min-h-9 min-w-0 flex-1 rounded-md border border-slate-700 bg-[#0d1119] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500" />
                              <button type="submit" disabled={!(replyDrafts[discussion._id] || "").trim()} aria-label="Send reply" className={`min-h-9 rounded-md bg-slate-800 px-3 text-sm text-white hover:bg-blue-600 disabled:opacity-50 ${keyboardFocusStyles}`}><FiSend aria-hidden="true" /></button>
                            </form>
                            {role === "ADMIN" && <button type="button" onClick={() => dispatch(moderateDiscussion({ discussionId: discussion._id, status: discussion.status === "hidden" ? "visible" : "hidden" }))} className={`text-xs font-medium text-amber-300 hover:text-amber-200 ${keyboardFocusStyles}`}>{discussion.status === "hidden" ? "Restore discussion" : "Hide discussion"}</button>}
                          </article>
                        ))}
                      </div>
                    </section>}
                  </li>
                )}
              </ol></>
            </section>
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
};

export default DisplayLectures;
