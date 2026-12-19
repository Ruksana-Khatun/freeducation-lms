import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiArrowRight, FiBookOpen } from "react-icons/fi";
import Layout from "../../Layout/Layout";
import { getUserData } from "../../Redux/authSlice";
import { cancelCourseBundle } from "../../Redux/razorpaySlice";
import { getAllCourses } from "../../Redux/courseSlice";
import { getMyCourseProgress } from "../../Redux/courseProgressSlice";

const Profile = () => {
  const dispatch = useDispatch();

  const userData = useSelector((state) => state?.auth?.data);
  const role = useSelector((state) => state?.auth?.role);
  const courses = useSelector((state) => state?.course?.coursesData || []);
  const progressEntries = useSelector((state) => state?.courseProgress?.entries || []);

  const enrolledCourseIds = (userData?.enrolledCourses || []).map((courseId) => {
    return String(courseId?._id || courseId);
  });
  const enrolledCourses = courses.filter((course) =>
    enrolledCourseIds.includes(String(course._id))
  );

  // Free courses can have saved progress without an enrollment record.
  const learningCourses = [...enrolledCourses];
  for (const progress of progressEntries) {
    if (!progress.course) continue;
    const alreadyListed = learningCourses.some(
      (course) => String(course._id) === String(progress.courseId)
    );
    if (!alreadyListed) learningCourses.push(progress.course);
  }

  const handleCourseCancelSubscription = async () => {
    await dispatch(cancelCourseBundle());
    await dispatch(getUserData());
  };

  useEffect(() => {
    dispatch(getUserData());
    dispatch(getAllCourses());
    dispatch(getMyCourseProgress());
  }, [dispatch]);

  return (
    <Layout>
      <main className="min-h-[90vh] bg-[#080b12] px-4 py-10 text-white sm:px-6">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
          <section className="flex w-full max-w-sm flex-col gap-4 self-center rounded-lg border border-slate-800 bg-[#0d1119] p-6 shadow-xl shadow-black/20">
            <h3 className="text-center text-xl font-semibold capitalize">
              {userData?.fullName}
            </h3>

            <div className="grid grid-cols-2 gap-y-2">
              <p>Email :</p>
              <p className="truncate">{userData?.email}</p>
              <p>Role :</p>
              <p>{role || userData?.role}</p>
              <p>Subscription :</p>
              <p>
                {userData?.subscription?.status === "active"
                  ? "Active"
                  : "Inactive"}
              </p>
            </div>

            {userData?.subscription?.status === "active" && (
              <button
                onClick={handleCourseCancelSubscription}
                className="w-full cursor-pointer rounded-sm bg-red-600 py-2 text-center font-semibold transition-all duration-300 ease-in-out hover:bg-red-500"
              >
                Cancel Subscription
              </button>
            )}
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#0d1119] p-5 sm:p-6" aria-labelledby="continue-learning-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">Your learning</p>
                <h2 id="continue-learning-heading" className="mt-1 text-xl font-bold">Continue learning</h2>
              </div>
              <Link to="/courses" className="text-sm font-semibold text-blue-300 transition hover:text-white">Browse courses</Link>
            </div>

            {learningCourses.length > 0 ? (
              <ul className="mt-5 grid gap-3 md:grid-cols-2">
                {learningCourses.map((course) => {
                  const savedProgress = progressEntries.find(
                    (entry) => String(entry.courseId) === String(course._id)
                  );
                  const completedCount = savedProgress?.completedCount || 0;
                  const totalLessons = course.numberOfLectures || 0;
                  const percentage = totalLessons
                    ? Math.round((completedCount / totalLessons) * 100)
                    : 0;

                  return (
                    <li key={course._id}>
                      <article className="flex h-full flex-col gap-4 rounded-lg border border-slate-800 bg-[#080b12] p-4 sm:flex-row sm:items-center">
                        <div className="h-20 w-full shrink-0 overflow-hidden rounded-md bg-slate-900 sm:h-20 sm:w-32">
                          {course.thumbnail?.secure_url ? (
                            <img src={course.thumbnail.secure_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-blue-300"><FiBookOpen className="h-7 w-7" /></div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-2 font-semibold text-slate-100">{course.title}</h3>
                          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-400">
                            <span>{completedCount} of {totalLessons} lessons complete</span>
                            <span>{percentage}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800" aria-hidden="true">
                            <div className="h-full rounded-full bg-blue-500" style={{ width: `${percentage}%` }} />
                          </div>
                          <Link
                            to="/course/displaylectures"
                            state={{ ...course }}
                            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 transition hover:text-white"
                          >
                            {savedProgress?.lastWatchedLectureId ? "Continue course" : "Start course"}
                            <FiArrowRight aria-hidden="true" />
                          </Link>
                          <Link to={`/course/certificate/${course._id}`} className="ml-3 text-sm font-semibold text-blue-300 hover:text-white">View certificate</Link>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-5 rounded-lg border border-dashed border-slate-700 p-5 text-sm leading-6 text-slate-400">
                Your enrolled courses and courses with saved progress will appear here.
              </p>
            )}
          </section>
        </div>
      </main>
    </Layout>
  );
};

export default Profile;
