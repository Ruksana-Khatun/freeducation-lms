import React, { useEffect, useState } from "react";
import { FiAward, FiBookOpen, FiCheckCircle, FiChevronDown, FiChevronUp, FiSearch, FiUsers } from "react-icons/fi";
import axiosInstance from "../../Helper/axiosInstance";

const LearnerCourseDetails = ({ learner }) => (
  <div className="mt-4 rounded-xl border border-slate-800 bg-[#080b12] p-4 sm:p-5">
    <p className="text-xs text-slate-400">
      {learner.role} · Joined {learner.joinedAt ? new Date(learner.joinedAt).toLocaleDateString("en-IN") : "—"}
    </p>
    <div className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {[
        { label: "Courses", value: learner.courses.length, icon: FiBookOpen },
        { label: "Lectures completed", value: learner.completedLessons, icon: FiCheckCircle },
        { label: "Certificates earned", value: learner.certificateCount, icon: FiAward },
      ].map(({ label, value, icon: Icon }) => (
        <div key={label} className="rounded-lg border border-slate-800 bg-[#111720] p-3">
          {React.createElement(Icon, { className: "text-blue-400", size: 18, "aria-hidden": true })}
          <p className="mt-2 text-lg font-semibold">{value}</p>
          <p className="text-xs text-slate-400">{label}</p>
        </div>
      ))}
    </div>
    <h4 className="mb-3 text-sm font-semibold">Course progress</h4>
    {learner.courses.length === 0 ? (
      <p className="text-sm text-slate-400">No enrolled courses yet.</p>
    ) : (
      <div className="grid gap-3 md:grid-cols-2">
        {learner.courses.map((course) => {
          const completed = course.totalLessons > 0 && course.completedLessons === course.totalLessons;
          return (
            <div key={course.courseId} className="rounded-lg border border-slate-800 bg-[#111720] p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-semibold">{course.title}</p>
                <span className={`rounded-full px-2 py-1 text-xs ${completed ? "bg-emerald-500/10 text-emerald-300" : "bg-blue-500/10 text-blue-300"}`}>
                  {completed ? "Completed" : "In progress"}
                </span>
              </div>
              <div className="mt-3 flex justify-between gap-2 text-xs text-slate-400">
                <span>{course.completedLessons} / {course.totalLessons} lectures</span><span>{course.percentage}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div className={`h-full rounded-full ${completed ? "bg-emerald-500" : "bg-blue-500"}`} style={{ width: `${course.percentage}%` }} />
              </div>
              {course.certificateEarned && <p className="mt-2 text-xs text-emerald-400">Certificate earned</p>}
            </div>
          );
        })}
      </div>
    )}
  </div>
);

const AdminLearners = () => {
  const [learners, setLearners] = useState([]);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [search, setSearch] = useState("");
  const [courseStatus, setCourseStatus] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [showFullList, setShowFullList] = useState(false);
  const [page, setPage] = useState(1);
  const previewSize = 3;
  const pageSize = showFullList ? 10 : previewSize;

  useEffect(() => {
    let active = true;
    const loadLearners = async () => {
      try {
        const response = await axiosInstance.get("/admin/users/learning-summary");
        if (!active) return;
        setLearners(response.data.learners || []);
        setStatus("loaded");
      } catch (error) {
        if (!active) return;
        setLoadError(error.response?.status
          ? `Could not load users (HTTP ${error.response.status}). Check that the updated backend is running.`
          : "Could not reach the backend. Check that it is running.");
        setStatus("failed");
      }
    };
    loadLearners();
    return () => { active = false; };
  }, [retryCount]);

  const retryLoading = () => {
    setStatus("loading");
    setLoadError("");
    setRetryCount((count) => count + 1);
  };

  const filteredLearners = learners.filter((learner) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = `${learner.fullName} ${learner.email}`.toLowerCase().includes(query);
    const matchesStatus = courseStatus === "all"
      || (courseStatus === "completed" && learner.completedCourses > 0)
      || (courseStatus === "learning" && learner.courses.length > learner.completedCourses)
      || (courseStatus === "none" && learner.courses.length === 0);
    return matchesSearch && matchesStatus;
  });
  const pageCount = Math.max(1, Math.ceil(filteredLearners.length / pageSize));
  const visibleLearners = filteredLearners.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section id="learners" className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111720]">
      <div className="flex w-full flex-wrap items-center justify-between gap-4 rounded-t-xl border-b-2 border-blue-600/70 border-l-4 border-l-blue-400 bg-[#203956] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-blue-500/10 p-2 text-blue-400"><FiUsers size={20} /></span>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">User management</h2>
            <p className="text-sm text-slate-400">Review learners and course activity.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
        <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-slate-400">
          <FiSearch aria-hidden="true" />
          <input aria-label="Search users" placeholder="Search name or email" value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); setShowFullList(false); }}
            className="min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-slate-500" />
        </label>
        <select aria-label="Filter students by course progress" value={courseStatus}
          onChange={(event) => { setCourseStatus(event.target.value); setPage(1); setShowFullList(false); }}
          className="rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-sm text-slate-200">
          <option value="all">All students</option>
          <option value="learning">Has courses in progress</option>
          <option value="completed">Has completed courses</option>
          <option value="none">No courses</option>
        </select>
        </div>
      </div>
      {status === "loading" && <p className="p-5 text-sm text-slate-400">Loading users…</p>}
      {status === "failed" && (
        <div role="alert" className="p-5 text-sm text-amber-300">
          {loadError}{" "}
          <button onClick={retryLoading} className="rounded-md border border-slate-700 px-3 py-1.5 text-blue-300">Retry</button>
        </div>
      )}
      {status === "loaded" && (
        <>
          <div id="learner-list" className="divide-y divide-slate-800">
            {visibleLearners.map((learner) => {
              const expanded = expandedId === learner._id;
              return (
                <article key={learner._id} className="p-4 sm:px-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/15 font-semibold text-blue-300">
                      {learner.fullName?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{learner.fullName}</h3>
                      <p className="break-all text-sm text-slate-400">{learner.email}</p>
                    </div>
                    <div className="text-sm text-slate-300">
                      <p>{learner.courses.length} courses · {learner.completedLessons} lectures done</p>
                      <p className="text-xs text-slate-400">{learner.completedCourses} completed · {learner.certificateCount} certificates</p>
                    </div>
                    <button aria-expanded={expanded} onClick={() => setExpandedId(expanded ? null : learner._id)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-semibold text-blue-300 hover:bg-blue-500/10">
                      {expanded ? "Hide details" : "View details"} {expanded ? <FiChevronUp /> : <FiChevronDown />}
                    </button>
                  </div>
                  {expanded && <LearnerCourseDetails learner={learner} />}
                </article>
              );
            })}
            {visibleLearners.length === 0 && <p className="p-5 text-sm text-slate-400">No matching users.</p>}
          </div>
          {filteredLearners.length > previewSize && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 p-4 sm:px-5">
              <p className="text-xs text-slate-400">Showing {visibleLearners.length} of {filteredLearners.length} users</p>
              <button aria-expanded={showFullList} aria-controls="learner-list"
                onClick={() => { setShowFullList(!showFullList); setPage(1); setExpandedId(null); }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-blue-400 bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300">
                {showFullList ? "Show less" : "See full list"} {showFullList ? <FiChevronUp /> : <FiChevronDown />}
              </button>
            </div>
          )}
          {showFullList && pageCount > 1 && (
            <div className="flex items-center justify-end gap-3 border-t border-slate-800 p-4 text-sm">
              <button disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-slate-700 px-3 py-2 disabled:opacity-40">Previous</button>
              <span className="text-slate-400">{page} / {pageCount}</span>
              <button disabled={page === pageCount} onClick={() => setPage(page + 1)} className="rounded-lg border border-slate-700 px-3 py-2 disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default AdminLearners;
