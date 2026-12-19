import React, { useEffect, useState } from "react";
import { FiAward, FiBarChart2, FiCheckCircle, FiUsers } from "react-icons/fi";
import axiosInstance from "../../Helper/axiosInstance";

const AdminLearningProgress = () => {
  const [courses, setCourses] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [issuedCount, setIssuedCount] = useState(0);
  const [draftRules, setDraftRules] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingCourseId, setSavingCourseId] = useState(null);
  const [savedCourseId, setSavedCourseId] = useState(null);

  const loadProgress = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/certificates/admin/progress");
      setCourses(response.data.courses || []);
      setCertificates(response.data.recentCertificates || []);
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

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-[#111720] p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-semibold">Learning analytics and certificates</h2>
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
                <Icon className="text-blue-300" size={20} />
                <p className="mt-3 text-2xl font-bold">{value}</p>
                <p className="text-xs text-slate-400">{label}</p>
              </div>
            ))}
          </div>
          <div>
            <h3 className="font-semibold">Course progress and rules</h3>
            <p className="mt-1 text-sm text-slate-400">Averages include learners with saved lesson activity.</p>
            <div className="mt-3 space-y-3">
              {courses.map((course) => (
                <article key={course.courseId} className="rounded-lg border border-slate-800 bg-[#080b12] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold">{course.title}</h4>
                      <p className="mt-1 text-xs text-slate-400">
                        {course.activeLearners} active · {course.completedLearners || 0} completed · {course.eligibleLearners} eligible · {course.issuedCertificates || 0} issued
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="h-2 max-w-sm flex-1 overflow-hidden rounded-full bg-slate-800">
                          <div className="h-full rounded-full bg-blue-500" style={{ width: `${course.averageProgress}%` }} />
                        </div>
                        <span className="text-xs text-slate-300">{course.averageProgress}% average</span>
                      </div>
                    </div>
                    <div className="flex items-end gap-2">
                      <label className="flex flex-col gap-1 text-xs text-slate-400">
                        Required completion (%)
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
                  </div>
                </article>
              ))}
              {courses.length === 0 && <p className="text-sm text-slate-400">No courses yet.</p>}
            </div>
          </div>
          <div>
            <h3 className="font-semibold">Recent certificates</h3>
            <p className="mt-1 text-sm text-slate-400">Latest 20 issued certificates.</p>
            <div className="mt-3 divide-y divide-slate-800 rounded-lg border border-slate-800 bg-[#080b12]">
              {certificates.map((certificate) => (
                <div key={certificate._id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                  <div>
                    <p className="font-semibold">{certificate.learnerName}</p>
                    <p className="text-slate-400">{certificate.courseTitle}</p>
                  </div>
                  <span className="text-xs text-slate-400">
                    {certificate.completionPercentage}% · {certificate.createdAt ? new Date(certificate.createdAt).toLocaleDateString("en-IN") : "—"}
                  </span>
                </div>
              ))}
              {certificates.length === 0 && <p className="p-3 text-sm text-slate-400">No certificates issued yet.</p>}
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default AdminLearningProgress;
