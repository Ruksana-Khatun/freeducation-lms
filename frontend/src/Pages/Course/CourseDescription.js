import React, { useEffect } from "react";
import { FiBookOpen, FiCheck, FiClock, FiUser } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Layout from "../../Layout/Layout";

const syllabusHeadings = [
  "Complete 0-1 Syllabus",
  "Complete 1-100 Syllabus",
  "Foundation",
  "Frontend",
  "Basic Devops",
  "Advanced Backend, System Design",
  "Advanced Devops",
  "Projects",
];

const splitCourseDescription = (description = "") => {
  const text = description.replace(/\s+/g, " ").trim();
  const syllabusIndex = text.toLowerCase().indexOf("syllabus");
  if (syllabusIndex < 0) return { introduction: text, sections: [] };

  const introduction = text.slice(0, syllabusIndex).trim();
  const syllabus = text.slice(syllabusIndex).replace(/^syllabus\s*/i, "");
  const headingPattern = new RegExp(`(${syllabusHeadings.join("|")})`, "gi");
  const sections = [];
  let currentHeading = "Course topics";
  let currentBody = "";

  syllabus.split(headingPattern).filter(Boolean).forEach((part) => {
    const matchedHeading = syllabusHeadings.find((heading) => heading.toLowerCase() === part.toLowerCase());
    if (matchedHeading) {
      if (currentBody.trim()) sections.push({ heading: currentHeading, body: currentBody.trim() });
      currentHeading = matchedHeading;
      currentBody = "";
    } else {
      currentBody += ` ${part}`;
    }
  });
  if (currentBody.trim()) sections.push({ heading: currentHeading, body: currentBody.trim() });

  return { introduction, sections };
};

const CourseDescription = () => {
  const { state: course } = useLocation();
  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.data);
  const enrolledCourseIds = userData?.enrolledCourses || [];
  const isEnrolled = enrolledCourseIds.some((id) => String(id) === String(course?._id));
  const coursePrice = Number(course?.price ?? 0);
  const canStartLearning = coursePrice === 0 || isEnrolled;
  const descriptionContent = splitCourseDescription(course?.description || "");

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!course) navigate("/courses", { replace: true });
  }, [course, navigate]);

  if (!course) return null;

  return (
    <Layout>
      <main className="min-h-screen bg-[#080b12] px-4 pb-16 pt-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-slate-400">
            <Link to="/courses" className="transition hover:text-blue-300">Courses</Link>
            <span aria-hidden="true">/</span>
            <span className="truncate text-slate-200">{course.title}</span>
          </nav>

          <div className="flex flex-col items-start gap-6 sm:flex-row sm:gap-6 xl:gap-12">
            <section className="w-full min-w-0 py-2 sm:flex-1 sm:py-8">
              {course.category && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">{course.category}</p>}
              <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{course.title}</h1>
              <section className="mt-5 max-w-3xl" aria-labelledby="about-course-heading">
                <h2 id="about-course-heading" className="text-lg font-semibold text-slate-100 sm:text-xl">About this course</h2>
                {descriptionContent.introduction && <p className="mt-3 text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">{descriptionContent.introduction}</p>}
                {descriptionContent.sections.length > 0 ? (
                  <div className="mt-7 space-y-6">
                    <h3 className="text-base font-semibold text-slate-100">What you’ll learn</h3>
                    {descriptionContent.sections.map((section, index) => {
                      const topics = section.body.split(/[,;•]+/).map((topic) => topic.trim()).filter(Boolean);
                      return (
                        <section key={`${section.heading}-${index}`}>
                          <h4 className="font-semibold text-blue-300">{section.heading}</h4>
                          {topics.length > 1 ? (
                            <ul className="mt-2 grid gap-x-8 gap-y-2 text-sm leading-6 text-slate-300 sm:grid-cols-2">
                              {topics.map((topic, topicIndex) => <li key={`${topic}-${topicIndex}`} className="flex gap-2"><span className="text-blue-400">•</span><span>{topic}</span></li>)}
                            </ul>
                          ) : (
                            <p className="mt-2 text-sm leading-6 text-slate-300">{section.body}</p>
                          )}
                        </section>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-3 whitespace-pre-line text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">{course.description}</p>
                )}
              </section>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-y border-slate-800 py-5 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2"><FiBookOpen className="text-blue-300" />{course.numberOfLectures || 0} lectures</span>
                {course.createdBy && <span className="inline-flex items-center gap-2"><FiUser className="text-blue-300" />Instructor: {course.createdBy}</span>}
                <span className="inline-flex items-center gap-2"><FiClock className="text-blue-300" />Learn at your pace</span>
              </div>

            </section>

            <aside className="h-fit w-full min-w-0 self-start overflow-hidden rounded-xl bg-[#11161d] shadow-xl shadow-black/20 sm:sticky sm:top-24 sm:w-64 sm:shrink-0 lg:w-80 xl:w-[22rem]">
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
                  <button onClick={() => navigate("/course/displaylectures", { state: { ...course } })} className="mt-5 w-full rounded-md bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500">Start learning</button>
                ) : (
                  <button onClick={() => navigate("/checkout", { state: { course } })} className="mt-5 w-full rounded-md bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-500">Buy now</button>
                )}

                <ul className="mt-5 space-y-3 border-t border-slate-800 pt-5 text-sm text-slate-300">
                  <li className="flex items-center gap-2"><FiCheck className="shrink-0 text-blue-400" />{course.numberOfLectures || 0} course lectures</li>
                  <li className="flex items-center gap-2"><FiCheck className="shrink-0 text-blue-400" />Learn at your own pace</li>
                  {course.createdBy && <li className="flex items-center gap-2"><FiCheck className="shrink-0 text-blue-400" />Taught by {course.createdBy}</li>}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </Layout>
  );
};

export default CourseDescription;
