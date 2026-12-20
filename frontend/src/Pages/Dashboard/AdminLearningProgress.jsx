import React, { useEffect, useState } from "react";
import { FiAward, FiBarChart2, FiCheckCircle, FiSearch, FiUsers } from "react-icons/fi";
import axiosInstance from "../../Helper/axiosInstance";

const AdminLearningProgress = () => {
  const [courses, setCourses] = useState([]);
  const [issuedCount, setIssuedCount] = useState(0);
  const [draftRules, setDraftRules] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingCourseId, setSavingCourseId] = useState(null);
  const [savedCourseId, setSavedCourseId] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState(() => {
    const selectedSort = new URLSearchParams(window.location.search).get("learningSort");
    return ["activity", "progress", "title"].includes(selectedSort) ? selectedSort : "activity";
  });
  const [activityFilter, setActivityFilter] = useState("all");

  const changeSort = (selectedSort) => {
    setSortBy(selectedSort);
    const url = new URL(window.location.href);
    url.searchParams.set("learningSort", selectedSort);
    window.history.replaceState(window.history.state, "", url);
  };

  const loadProgress = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/certificates/admin/progress");
      setCourses(response.data.courses || []);
      setIssuedCount(response.data.issuedCount || 0);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load learning analytics. Check the backend and retry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProgress();
  }, []);

  const saveRule = async (course) => {
    const requiredPercentage = Number(draftRules[course.courseId] ?? course.requiredPercentage);
    if (!Number.isInteger(requiredPercentage) || requiredPercentage < 1 || requiredPercentage > 100) {
      setError("Enter a whole percentage from 1 to 100.");
      return;
    }
    setSavingCourseId(course.courseId);
    setSavedCourseId(null);
    setError("");
    try {
      await axiosInstance.patch(`/certificates/admin/${course.courseId}`, { requiredPercentage });
      setDraftRules((previous) => {
        const updated = { ...previous };
        delete updated[course.courseId];
        return updated;
      });
      await loadProgress();
      setSavedCourseId(course.courseId);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save certificate rule.");
    } finally {
      setSavingCourseId(null);
    }
  };

  const totals = courses.reduce((summary, course) => ({
    activity: summary.activity + course.activeLearners,
    completed: summary.completed + (course.completedLearners || 0),
    eligible: summary.eligible + course.eligibleLearners,
  }), { activity: 0, completed: 0, eligible: 0 });
  const metrics = [
    { label: "Course activity records", value: totals.activity, icon: FiUsers },
    { label: "Completed courses", value: totals.completed, icon: FiCheckCircle },
    { label: "Eligible completions", value: totals.eligible, icon: FiBarChart2 },
    { label: "Certificates issued", value: issuedCount, icon: FiAward },
  ];
  const visibleCourses = courses.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(search.trim().toLowerCase());
    const matchesActivity = activityFilter === "all"
      || (activityFilter === "active" ? course.activeLearners > 0 : course.activeLearners === 0);
    return matchesSearch && matchesActivity;
  }).sort((first, second) => {
    if (sortBy === "title") return first.title.localeCompare(second.title);
    if (sortBy === "progress") return second.averageProgress - first.averageProgress;
    return second.activeLearners - first.activeLearners;
  });

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-[#111720] p-5 sm:p-6">
      <div className="-mx-5 -mt-5 rounded-t-xl border-b-2 border-blue-600/70 border-l-4 border-l-blue-400 bg-[#203956] px-5 py-4 sm:-mx-6 sm:-mt-6 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight text-white">Learning analytics</h2>
        <p className="mt-1 text-sm text-slate-400">Review course activity, eligibility and certificate rules.</p>
      </div>
      {error && (
        <div role="alert" className="rounded-lg border border-amber-800 p-3 text-sm text-amber-300">
          {error} <button onClick={loadProgress} className="ml-2 text-blue-300">Refresh</button>
        </div>
      )}
      {loading && <p className="text-sm text-slate-400">Loading analytics…</p>}
      {!loading && (!error || courses.length > 0) && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {metrics.map(({ label, value, icon: Icon }) => (
              <div key={label} className="rounded-lg border border-slate-800 bg-[#080b12] p-4">
                {React.createElement(Icon, { className: "text-blue-300", size: 20 })}
                <p className="mt-3 text-2xl font-bold">{value}</p>
                <p className="text-xs text-slate-400">{label}</p>
              </div>
            ))}
          </div>
          <div>
            <h3 className="text-lg font-semibold">Course learning progress</h3>
            <p className="mt-1 text-sm text-slate-400">See how much of each course learners have completed.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-slate-400">
                <FiSearch aria-hidden="true" />
                <input aria-label="Search learning analytics" placeholder="Search courses" value={search}
                  onChange={(event) => setSearch(event.target.value)} className="min-w-0 bg-transparent text-sm text-white outline-none" />
              </label>
              <select aria-label="Filter course activity" value={activityFilter} onChange={(event) => setActivityFilter(event.target.value)}
                className="rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-sm text-slate-200">
                <option value="all">All courses</option>
                <option value="active">With activity</option>
                <option value="none">Without activity</option>
              </select>
              <select aria-label="Sort learning analytics" value={sortBy} onChange={(event) => changeSort(event.target.value)}
                className="rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-sm text-slate-200">
                <option value="activity">Sort: Most activity</option>
                <option value="progress">Sort: Highest progress</option>
                <option value="title">Sort: Course title</option>
              </select>
            </div>
            <details className="mt-3 rounded-lg border border-slate-800 bg-[#080b12] p-3 text-sm">
              <summary className="cursor-pointer font-medium text-blue-300">How is the average calculated?</summary>
              <p className="mt-2 text-slate-400">
                We average the lesson completion percentages of learners with saved activity.
                For example, if two learners are at 50% and 0%, the course average is 25%.
                The certificate requirement is a separate setting.
              </p>
            </details>
            <div className="mt-4 divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800 bg-[#080b12]">
              {visibleCourses.map((course) => (
                <article key={course.courseId} className="p-4">
                  <div className="grid gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(100px,1fr)_minmax(0,1fr)] md:items-center">
                    <div className="min-w-0">
                      <h4 className="break-words font-semibold text-slate-100">{course.title}</h4>
                      <p className="mt-1 text-xs text-slate-400">{course.activeLearners} learner records · {course.totalLessons} lessons</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Average progress</p>
                      {course.activeLearners > 0 ? (
                        <>
                          <p className="mt-1 font-semibold text-blue-300">{course.averageProgress}%</p>
                          <div role="progressbar" aria-label="Average progress" aria-valuenow={course.averageProgress}
                            aria-valuemin={0} aria-valuemax={100} className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
                            <div className="h-full rounded-full bg-blue-500" style={{ width: String(course.averageProgress) + "%" }} />
                          </div>
                        </>
                      ) : <p className="mt-1 text-sm text-slate-400">No activity</p>}
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      {[
                        ["Finished", course.completedLearners || 0],
                        ["Eligible", course.eligibleLearners || 0],
                        ["Issued", course.issuedCertificates || 0],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-lg bg-[#111720] px-2 py-2">
                          <p className="font-semibold">{value}</p>
                          <p className="text-xs text-slate-400">{label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-medium text-blue-300">
                      Certificate requirement · {course.requiredPercentage}% of lessons
                    </summary>
                    <p className="mt-2 text-xs text-slate-400">Learners must complete this share of lessons to become eligible.</p>
                    <div className="mt-3 flex items-end gap-2">
                      <label className="flex flex-col gap-1 text-xs text-slate-400">
                        Required lesson completion (%)
                        <input type="number" min="1" max="100" step="1"
                          value={draftRules[course.courseId] ?? course.requiredPercentage}
                          onChange={(event) => {
                            setDraftRules({ ...draftRules, [course.courseId]: event.target.value });
                            setSavedCourseId(null);
                          }}
                          className="w-32 rounded-lg border border-slate-700 bg-[#111720] px-3 py-2 text-sm text-white" />
                      </label>
                      <button onClick={() => saveRule(course)} disabled={savingCourseId !== null}
                        className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold hover:bg-blue-500 disabled:opacity-60">
                        {savingCourseId === course.courseId ? "Saving…" : savedCourseId === course.courseId ? "Saved" : "Save rule"}
                      </button>
                    </div>
                  </details>
                </article>
              ))}
              {visibleCourses.length === 0 && <p className="p-4 text-sm text-slate-400">No courses match these filters.</p>}
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default AdminLearningProgress;
