import React, { useEffect, useState } from "react";
import axiosInstance from "../../Helper/axiosInstance";

const AdminLearningProgress = () => {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingCourseId, setSavingCourseId] = useState(null);

  const loadProgress = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axiosInstance.get("/certificates/admin/progress");
      setCourses(response.data.courses || []);
    } catch (requestError) {
      if (!requestError.response) {
        setError("Cannot connect to the backend. Check that it is running and try again.");
      } else if (requestError.response.status === 404) {
        setError("The learning progress endpoint was not found. Restart the updated backend.");
      } else {
        setError(requestError.response.data?.message || "Could not load learning progress");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProgress();
  }, []);
  const saveRule = async (course) => {
    const requiredPercentage = Number(course.requiredPercentage);
    if (!Number.isInteger(requiredPercentage) || requiredPercentage < 1 || requiredPercentage > 100) {
      setError("Enter a whole percentage from 1 to 100.");
      return;
    }
    setSavingCourseId(course.courseId);
    setError("");
    try {
      await axiosInstance.patch(`/certificates/admin/${course.courseId}`, { requiredPercentage });
      const response = await axiosInstance.get("/certificates/admin/progress");
      setCourses(response.data.courses || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save certificate rule");
    } finally {
      setSavingCourseId(null);
    }
  };

  const changeRule = (courseId, value) => {
    setCourses((previous) => previous.map((course) =>
      course.courseId === courseId ? { ...course, requiredPercentage: value } : course
    ));
  };

  return (
    <section className="mx-auto w-full max-w-6xl rounded-xl border border-slate-800 bg-[#0d1119] p-5 sm:p-6">
      <h2 className="text-xl font-semibold">Learning progress and certificates</h2>
      <p className="mt-1 text-sm text-slate-400">Progress averages include learners with saved lesson activity.</p>
      {error && (
        <div role="alert" className="mt-3">
          <p className="text-red-300">{error}</p>
          <button onClick={loadProgress} className="mt-2 rounded-md border border-slate-700 px-3 py-2 text-sm">
            Retry
          </button>
        </div>
      )}
      {loading && <p className="mt-4 text-slate-400">Loading progress…</p>}
      {!loading && !error && courses.length === 0 && <p className="mt-4 text-slate-400">No courses yet.</p>}
      <div className="mt-4 grid gap-3">
        {courses.map((course) => (
          <article key={course.courseId} className="rounded-lg border border-slate-800 bg-[#111720] p-4">
            <h3 className="font-semibold">{course.title}</h3>
            <p className="mt-2 text-sm text-slate-400">
              {course.activeLearners} active learners · {course.averageProgress}% average · {course.eligibleLearners} certificate eligible
            </p>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1 text-sm text-slate-300">
                Required completion (%)
                <input type="number" min="1" max="100" value={course.requiredPercentage}
                  onChange={(event) => changeRule(course.courseId, event.target.value)}
                  className="w-32 rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-white" />
              </label>
              <button onClick={() => saveRule(course)} disabled={savingCourseId !== null}
                className="rounded-md bg-blue-600 px-4 py-2 font-semibold disabled:opacity-60">
                {savingCourseId === course.courseId ? "Saving…" : "Save rule"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default AdminLearningProgress;
