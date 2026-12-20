import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiActivity, FiBookOpen, FiCheckCircle, FiLayers } from "react-icons/fi";
import Layout from "../../Layout/Layout";
import { getUserData } from "../../Redux/authSlice";
import { getAllCourses } from "../../Redux/courseSlice";
import { getMyCourseProgress } from "../../Redux/courseProgressSlice";
import axiosInstance from "../../Helper/axiosInstance";

const Profile = () => {
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState("Overview");
  const [certificates, setCertificates] = useState([]);
  const [certificateStatus, setCertificateStatus] = useState("loading");
  const [courseCertificateStatuses, setCourseCertificateStatuses] = useState(null);
  const userData = useSelector((state) => state.auth.data);
  const courses = useSelector((state) => state.course.coursesData || []);
  const progressEntries = useSelector((state) => state.courseProgress.entries);
  const progressStatus = useSelector((state) => state.courseProgress.overviewStatus);

  useEffect(() => {
    dispatch(getUserData());
    dispatch(getAllCourses());
    dispatch(getMyCourseProgress());
    let active = true;
    axiosInstance.get("/certificates/mine")
      .then((response) => {
        if (!active) return;
        setCertificates(response.data.certificates || []);
        setCertificateStatus("loaded");
      })
      .catch(() => {
        if (active) setCertificateStatus("failed");
      });
    return () => { active = false; };
  }, [dispatch]);

  const enrolledIds = new Set((userData?.enrolledCourses || []).map(
    (course) => String(course?._id || course)
  ));
  const learningCourses = courses.filter((course) => enrolledIds.has(String(course._id)));
  for (const progress of progressEntries) {
    if (progress.course && !learningCourses.some((course) => String(course._id) === String(progress.courseId))) {
      learningCourses.push(progress.course);
    }
  }

  const learningItems = learningCourses.map((course) => {
    const progress = progressEntries.find((entry) => String(entry.courseId) === String(course._id));
    const total = progress?.totalLessons ?? course.numberOfLectures ?? 0;
    const completed = progress?.completedCount || 0;
    return {
      course,
      progress,
      total,
      completed,
      percentage: total ? Math.min(100, Math.round(completed / total * 100)) : 0,
      isComplete: total > 0 && completed >= total,
    };
  });
  const learningCourseIds = learningCourses.map((course) => String(course._id)).sort().join(",");

  useEffect(() => {
    if (certificateStatus !== "failed" || !learningCourseIds) return;
    let active = true;
    const courseIds = learningCourseIds.split(",");
    Promise.all(courseIds.map(async (courseId) => {
      try {
        const response = await axiosInstance.get(`/certificates/${courseId}`);
        return { courseId, ...response.data };
      } catch {
        return { courseId, unavailable: true };
      }
    })).then((statuses) => {
      if (active) setCourseCertificateStatuses(statuses);
    });
    return () => { active = false; };
  }, [certificateStatus, learningCourseIds]);
  const completedCourses = learningItems.filter((item) => item.isComplete).length;
  const completedLectures = learningItems.reduce((sum, item) => sum + item.completed, 0);
  const activeCourses = learningItems.length - completedCourses;
  const stats = [
    { label: "Total courses", value: learningItems.length, icon: FiLayers },
    { label: "Active", value: activeCourses, icon: FiActivity },
    { label: "Completed", value: completedCourses, icon: FiCheckCircle },
    { label: "Lectures done", value: completedLectures, icon: FiBookOpen },
  ];

  const renderCourses = (items) => items.length ? (
    <ul className="mt-3 space-y-2">
      {items.map(({ course, progress, total, completed, percentage, isComplete }) => (
        <li key={course._id} className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-lg border border-slate-800 bg-[#080b12] p-3 sm:grid-cols-[128px_minmax(0,1fr)_auto]">
          <div className="relative h-[54px] w-[96px] overflow-hidden rounded-md bg-slate-900 sm:h-[72px] sm:w-[128px]">
            {course.thumbnail?.secure_url
              ? <img src={course.thumbnail.secure_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
              : <div className="flex h-full items-center justify-center text-blue-300"><FiBookOpen size={28} /></div>}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold text-slate-100 sm:text-base">{course.title}</h3>
            {course.createdBy && <p className="truncate text-xs text-slate-400">{course.createdBy}</p>}
            <div className="mt-1.5 flex justify-between gap-2 text-xs text-slate-400">
              <span>{completed} / {total} lectures</span><span>{percentage}%</span>
            </div>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-blue-500" style={{ width: `${percentage}%` }} />
            </div>
          </div>
          <Link to="/course/displaylectures" state={{ ...course }}
            className="col-start-2 justify-self-start rounded-md bg-blue-600 px-3 py-1.5 text-center text-xs font-semibold hover:bg-blue-500 sm:col-start-auto sm:justify-self-end">
            {isComplete ? "Review course" : progress?.lastWatchedLectureId ? "Continue" : "Start course"}
          </Link>
        </li>
      ))}
    </ul>
  ) : (
    <p className="mt-4 rounded-xl border border-dashed border-slate-700 p-5 text-sm text-slate-400">
      No courses to show yet. <Link to="/courses" className="text-blue-300">Browse courses</Link>
    </p>
  );

  return (
    <Layout>
      <main className="min-h-[90vh] bg-[#080b12] px-4 py-8 text-slate-100 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-6">
          <h1 className="text-2xl font-bold">My learning</h1>
          <section aria-label="Learning statistics" className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-xl border border-slate-800 bg-[#111720] p-5">
                {React.createElement(Icon, { className: "text-xl text-blue-300", "aria-hidden": true })}
                <p className="mt-3 text-3xl font-bold">{progressStatus === "loading" ? "—" : value}</p>
                <p className="mt-1 text-sm text-slate-400">{label}</p>
              </div>
            ))}
          </section>
          <nav aria-label="Learning profile" className="flex gap-1 rounded-xl border border-slate-800 bg-[#111720] p-1">
            {["Overview", "My Courses", "Certificates"].map((tab) => (
              <button key={tab} type="button" onClick={() => setActiveTab(tab)} aria-current={activeTab === tab ? "page" : undefined}
                className={`flex-1 rounded-lg px-2 py-3 text-sm font-semibold ${activeTab === tab ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"}`}>
                {tab}
              </button>
            ))}
          </nav>
          {progressStatus === "failed" && <p role="alert" className="text-sm text-amber-300">Learning progress could not be loaded. Refresh to try again.</p>}
          {activeTab === "Overview" && (
            <section className="rounded-xl border border-slate-800 bg-[#111720] p-5">
              <h2 className="text-xl font-bold">Continue learning</h2>
              {renderCourses(learningItems.filter((item) => !item.isComplete))}
            </section>
          )}
          {activeTab === "My Courses" && (
            <section className="rounded-xl border border-slate-800 bg-[#111720] p-5">
              <h2 className="text-xl font-bold">My Courses</h2>
              {renderCourses(learningItems)}
            </section>
          )}
          {activeTab === "Certificates" && (
            <section className="rounded-xl border border-slate-800 bg-[#111720] p-5">
              <h2 className="text-xl font-bold">Certificates</h2>
              {certificateStatus === "loading" && <p className="mt-4 text-slate-400">Loading certificates…</p>}
              {certificateStatus === "failed" && learningCourseIds && !courseCertificateStatuses &&
                <p className="mt-4 text-slate-400">Checking course eligibility…</p>}
              {certificateStatus !== "loading" && learningItems.length === 0 && progressStatus === "succeeded" &&
                <p className="mt-4 text-sm text-slate-400">Enroll in a course to track certificate eligibility.</p>}
              {certificateStatus !== "loading" && (
                <ul className="mt-4 space-y-3">
                  {learningItems.map(({ course, completed, total }) => {
                    const issued = certificates.find((entry) => String(entry.courseId) === String(course._id));
                    const status = courseCertificateStatuses?.find((entry) => entry.courseId === String(course._id));
                    const certificate = issued || status?.certificate;
                    const required = status?.requiredPercentage ?? course.certificateCompletionPercentage ?? 100;
                    const percentage = status?.percentage ?? (total ? Math.floor(completed / total * 100) : 0);
                    const eligible = status?.eligible ?? (total > 0 && percentage >= required);
                    const unavailable = status?.unavailable || (!status && progressStatus === "failed");
                    return (
                      <li key={course._id} className="rounded-lg border border-slate-800 bg-[#080b12] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold">{course.title}</span>
                          {(certificate || (eligible && !unavailable)) && (
                            <Link to={`/course/certificate/${course._id}`} className="text-sm font-semibold text-blue-300">
                              {certificate ? "View certificate" : "Get certificate"}
                            </Link>
                          )}
                        </div>
                        {!certificate && (unavailable ? (
                          <p className="mt-2 text-sm text-slate-400">Eligibility is currently unavailable. <Link className="text-blue-300" to={`/course/certificate/${course._id}`}>Check status</Link></p>
                        ) : !eligible && (
                          <p className="mt-2 text-sm text-slate-400">
                            Not eligible yet. Complete {required}% of the course to unlock your certificate. ({percentage}% complete)
                          </p>
                        ))}
                      </li>
                    );
                  })}
                  {certificates.filter((certificate) => !learningItems.some(
                    (item) => String(item.course._id) === String(certificate.courseId)
                  )).map((certificate) => (
                    <li key={certificate._id} className="rounded-lg border border-slate-800 p-4">
                      <span className="font-semibold">{certificate.courseTitle}</span>
                      <Link to={`/course/certificate/${certificate.courseId}`} className="ml-3 text-sm text-blue-300">View certificate</Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </main>
    </Layout>
  );
};

export default Profile;
