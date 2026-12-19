import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FiArrowRight, FiBookOpen, FiClock, FiLayers } from "react-icons/fi";
import Layout from "../Layout/Layout";
import CatalogCourseCard from "../Components/CatalogCourseCard";
import { getAllCourses } from "../Redux/courseSlice";

const Homepage = () => {
  const dispatch = useDispatch();
  const courses = useSelector((state) => state?.course?.coursesData || []);

  useEffect(() => {
    dispatch(getAllCourses());
  }, [dispatch]);

  const featuredCourses = [...courses]
    .sort((first, second) => new Date(second.createdAt || 0) - new Date(first.createdAt || 0))
    .slice(0, 3);
  const categories = Array.from(new Set(courses.map((course) => course.category?.trim()).filter(Boolean)));
  const featuredCourse = featuredCourses[0];

  return (
    <Layout>
      <div className="min-h-screen bg-[#080b12] text-white">
        <section className="relative overflow-hidden border-b border-slate-800/70">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_15%,rgba(37,99,235,0.20),transparent_55%)]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-800/60 bg-blue-950/40 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-blue-300">
                <FiBookOpen aria-hidden="true" /> Learning platform
              </span>
              <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
                Learn with <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">FreeEducation</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">
                Explore practical courses, learn at your own pace, and build skills for your next step.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/courses" className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-300">
                  Explore courses <FiArrowRight aria-hidden="true" />
                </Link>
                <Link to="/signup" className="rounded-lg border border-slate-700 bg-[#111720] px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-blue-500">
                  Create account
                </Link>
              </div>
            </div>
            {featuredCourse && (
              <div className="rounded-3xl border border-blue-900/60 bg-[#111720]/80 p-3 shadow-2xl shadow-blue-950/30">
                <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-blue-950 to-slate-900">
                  {featuredCourse.thumbnail?.secure_url ? (
                    <img src={featuredCourse.thumbnail.secure_url} alt="" className="aspect-video w-full object-cover" />
                  ) : (
                    <div className="flex aspect-video items-center justify-center text-blue-300"><FiBookOpen size={48} /></div>
                  )}
                </div>
                <div className="p-4 sm:p-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">Latest course</p>
                  <h2 className="mt-2 text-xl font-bold sm:text-2xl">{featuredCourse.title}</h2>
                  <Link to="/course/description" state={{ ...featuredCourse }} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-blue-200">
                    View course <FiArrowRight aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {categories.length > 0 && (
          <section className="mx-auto max-w-7xl px-5 pt-12 sm:px-8">
            <h2 className="text-2xl font-bold">Explore by category</h2>
            <nav aria-label="Course categories" className="mt-4 flex flex-wrap gap-2">
              {categories.map((category) => (
                <Link key={category} to={`/courses?category=${encodeURIComponent(category)}`} className="rounded-full border border-slate-700 bg-[#111720] px-4 py-2 text-sm text-slate-300 transition hover:border-blue-500 hover:text-blue-200">
                  {category}
                </Link>
              ))}
            </nav>
          </section>
        )}

        {featuredCourses.length > 0 && (
          <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-blue-300">Course library</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight">Recently added</h2>
              </div>
              <Link to="/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-300 hover:text-blue-200">
                View all courses <FiArrowRight aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCourses.map((course) => <CatalogCourseCard key={course._id} course={course} />)}
            </div>
          </section>
        )}

        <section className="mx-auto grid max-w-7xl gap-4 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
          {[
            { icon: FiLayers, title: "Explore courses", description: "Find topics and categories that match your interests." },
            { icon: FiClock, title: "Learn at your pace", description: "Return to lessons when it suits your schedule." },
            { icon: FiBookOpen, title: "Track your learning", description: "Keep your notes and lesson progress together." },
          ].map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-2xl border border-slate-800 bg-[#111720] p-5">
              <Icon className="h-5 w-5 text-blue-300" aria-hidden="true" />
              <h2 className="mt-4 font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
            </div>
          ))}
        </section>
      </div>
    </Layout>
  );
};

export default Homepage;
