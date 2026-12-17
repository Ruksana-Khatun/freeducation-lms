import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Layout from "../Layout/Layout";
import { getAllCourses } from "../Redux/courseSlice";

const accentSets = [
  "from-sky-500/30 via-blue-700/20 to-slate-950",
  "from-violet-500/30 via-indigo-700/20 to-slate-950",
  "from-cyan-500/30 via-teal-700/20 to-slate-950",
];

const Homepage = () => {
  const dispatch = useDispatch();
  const courses = useSelector((state) => state?.course?.coursesData || []);

  useEffect(() => {
    dispatch(getAllCourses());
  }, [dispatch]);

  const featuredCourses = [...courses]
    .sort((first, second) => new Date(second.createdAt || 0) - new Date(first.createdAt || 0))
    .slice(0, 3);
  const categories = Array.from(
    new Set(courses.map((course) => course.category?.trim()).filter(Boolean))
  );

  return (
    <Layout>
      <div className="min-h-screen bg-[#080b12] text-white">
        <section className="relative overflow-hidden px-5 pb-14 pt-20 sm:px-8 sm:pt-24">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,rgba(37,99,235,0.18),transparent_48%)]" />
          <div className="relative mx-auto max-w-6xl text-center">
            <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
                FreeEducation
              </span>
              <span className="text-slate-200"> for your next step</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
              Learn new skills and discover fresh opportunities with courses made for real life. Study at your own pace and build knowledge you can use every day. Keep growing and take the next step toward the career you want.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/courses"
                className="rounded-md bg-gradient-to-r from-blue-500 to-blue-700 px-6 py-3 text-sm font-semibold shadow-lg shadow-blue-950/40 transition hover:brightness-110"
              >
                Explore Courses
              </Link>
              <Link
                to="/signup"
                className="rounded-md bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white"
              >
                Get Started
              </Link>
            </div>
            {categories.length > 0 && (
              <nav aria-label="Course categories" className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-medium text-blue-300">
                {categories.map((category) => (
                  <Link
                    key={category}
                    to={`/courses?category=${encodeURIComponent(category)}`}
                    className="transition hover:text-white"
                  >
                    {category}
                  </Link>
                ))}
              </nav>
            )}
          </div>

          <div className="relative mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.length > 0
              ? featuredCourses.map((course, index) => (
                  <Link
                    key={course._id || course.title}
                    to="/course/description"
                    state={{ ...course }}
                    className="group overflow-hidden rounded-xl border border-slate-800 bg-[#10151f] text-left transition hover:-translate-y-1 hover:border-blue-500/60"
                  >
                    <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${accentSets[index % accentSets.length]}`}>
                      {course?.thumbnail?.secure_url ? (
                        <img
                          src={course.thumbnail.secure_url}
                          alt={course.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-end p-5">
                          <span className="text-2xl font-bold text-white/90">{course.category || "Featured course"}</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">{course.category || "Featured course"}</p>
                      <h2 className="mt-2 line-clamp-1 text-lg font-bold text-slate-100">{course.title}</h2>
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">{course.description}</p>
                    </div>
                  </Link>
                ))
              : ["Learn at your pace", "Build practical skills", "Start something new"].map((title, index) => (
                  <Link
                    key={title}
                    to="/courses"
                    className={`group flex min-h-52 flex-col justify-end overflow-hidden rounded-xl border border-slate-800 bg-gradient-to-br ${accentSets[index]} p-6 transition hover:-translate-y-1 hover:border-blue-500/60`}
                  >
                    <span className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">FreeEducation</span>
                    <span className="text-xl font-bold">{title}</span>
                    <span className="mt-2 text-sm text-slate-300">Explore the course library</span>
                  </Link>
                ))}
          </div>
        </section>

        <section className="mx-auto mb-14 max-w-6xl px-5 sm:px-8">
          <div className="rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8 sm:px-10 sm:py-10">
            <h2 className="mt-3 max-w-2xl text-2xl font-bold leading-tight sm:text-3xl">Learn by building skills you can use.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
              Explore practical courses and follow a clear learning path from the basics to skills you can use in real projects.
            </p>
            <Link to="/courses" className="mt-5 inline-flex rounded-md bg-white px-4 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50">
              Browse courses
            </Link>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Homepage;
