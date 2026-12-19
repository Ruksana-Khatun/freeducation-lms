import React, { useEffect, useState } from "react";
import { FiBookOpen, FiCheck, FiClock, FiUser } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Layout from "../../Layout/Layout";
import Checkout from "../Payment/Checkout";

const formatDescriptionLines = (description = "") =>
  description
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const CourseDescription = () => {
  const { state: course } = useLocation();
  const navigate = useNavigate();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const userData = useSelector((state) => state.auth.data);
  const enrolledCourseIds = userData?.enrolledCourses || [];
  const isEnrolled = enrolledCourseIds.some((id) => String(id) === String(course?._id));
  const coursePrice = Number(course?.price ?? 0);
  const canStartLearning = coursePrice === 0 || isEnrolled;
  const descriptionLines = formatDescriptionLines(course?.description || "");

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!course) navigate("/courses", { replace: true });
  }, [course, navigate]);

  if (!course) return null;

  return (
    <Layout>
      <div className="min-h-screen bg-[#080b12] px-4 pb-16 pt-8 text-slate-200 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-slate-400">
            <Link to="/courses" className="transition hover:text-blue-300">Courses</Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-slate-200">{course.title}</span>
          </nav>

          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-12">
            <section className="min-w-0 py-2 sm:py-8">
              {course.category && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">{course.category}</p>}
              <h1 className="mt-4 max-w-3xl break-words text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{course.title}</h1>
              <section className="mt-5 max-w-3xl" aria-labelledby="about-course-heading">
                <h2 id="about-course-heading" className="text-lg font-semibold text-slate-100 sm:text-xl">About this course</h2>
                <div className="mt-3 space-y-3 break-words text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                  {descriptionLines.map((line, index) => {
                    const isBullet = /^[-*•]\s+/.test(line);
                    const content = isBullet ? line.replace(/^[-*•]\s+/, "") : line;
                    return isBullet ? (
                      <p key={`${index}-${line}`} className="flex gap-3"><span className="text-blue-400">•</span><span>{content}</span></p>
                    ) : (
                      <p key={`${index}-${line}`}>{line}</p>
                    );
                  })}
                </div>
              </section>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-y border-slate-800 py-5 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2"><FiBookOpen className="text-blue-300" />{course.numberOfLectures || 0} lectures</span>
                {course.createdBy && <span className="inline-flex items-center gap-2"><FiUser className="text-blue-300" />Instructor: {course.createdBy}</span>}
                <span className="inline-flex items-center gap-2"><FiClock className="text-blue-300" />Learn at your pace</span>
              </div>

            </section>

            <aside aria-label="Course access" className="h-fit w-full min-w-0 self-start overflow-hidden rounded-2xl border border-white/10 bg-[#111720] shadow-xl shadow-black/20 lg:sticky lg:top-24">
              <div className="aspect-video bg-gradient-to-br from-blue-950 to-slate-900">
                {course.thumbnail?.secure_url ? (
                  <img src={course.thumbnail.secure_url} alt={`${course.title} course thumbnail`} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-blue-300"><FiBookOpen className="h-12 w-12" /></div>
                )}
              </div>
              <div className="p-5 sm:p-6">
                <p className="text-xs text-slate-400">Course access</p>
                <p className="mt-1 text-3xl font-bold tracking-tight">{canStartLearning ? "Included" : `₹${coursePrice.toLocaleString("en-IN")}`}</p>
                <p className="mt-2 text-sm text-slate-400">{canStartLearning ? "You have access to this course." : "Access this course with a secure checkout."}</p>

                {canStartLearning ? (
                  <button type="button" onClick={() => navigate("/course/displaylectures", { state: { ...course } })} className="ui-primary-button mt-5 w-full">Start learning</button>
                ) : (
                  <button type="button" onClick={() => setIsCheckoutOpen(true)} disabled={isCheckoutOpen} className="ui-primary-button mt-5 w-full disabled:opacity-60">Buy now</button>
                )}
                {isCheckoutOpen && <Checkout selectedCourse={course} onClose={() => setIsCheckoutOpen(false)} />}

                <ul className="mt-5 space-y-3 border-t border-slate-800 pt-5 text-sm text-slate-300">
                  <li className="flex items-center gap-2"><FiCheck className="shrink-0 text-blue-400" />{course.numberOfLectures || 0} course lectures</li>
                  <li className="flex items-center gap-2"><FiCheck className="shrink-0 text-blue-400" />Learn at your own pace</li>
                  {course.createdBy && <li className="flex items-center gap-2"><FiCheck className="shrink-0 text-blue-400" />Taught by {course.createdBy}</li>}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CourseDescription;
