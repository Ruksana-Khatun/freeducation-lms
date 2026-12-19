import React, { useEffect, useMemo, useState } from "react";
import { FiBookOpen, FiSearch } from "react-icons/fi";
import { Link, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Layout from "../../Layout/Layout";
import { getAllCourses } from "../../Redux/courseSlice";
import logo from "../../Assets/Images/QuotesPersonalityImage/logo.webp";

const Courses = () => {
  const dispatch = useDispatch();
  const courses = useSelector((state) => state?.course?.coursesData || []);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category")?.trim().toLowerCase() || "";
  const [searchTerm, setSearchTerm] = useState("");

  const categories = useMemo(() => {
    const availableCategories = new Map();

    courses.forEach((course) => {
      const category = course.category?.trim();
      if (category) availableCategories.set(category.toLowerCase(), category);
    });

    return Array.from(availableCategories.values()).sort((first, second) =>
      first.localeCompare(second)
    );
  }, [courses]);

  useEffect(() => {
    dispatch(getAllCourses());
  }, [dispatch]);

  const filteredCourses = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesCategory = !selectedCategory ||
        course.category?.trim().toLowerCase() === selectedCategory;
      const searchableText = `${course.title || ""} ${course.description || ""} ${course.category || ""} ${course.createdBy || ""}`.toLowerCase();
      const matchesSearch = !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [courses, searchTerm, selectedCategory]);

  return (
    <Layout>
      <main className="min-h-screen bg-[#080b12] px-5 pb-16 pt-12 text-white sm:px-8 sm:pt-16">
        <section className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-[#111720] px-3 py-1.5 text-xs text-slate-300">
              <img src={logo} alt="" className="h-6 w-6 rounded-full bg-white object-cover" />
              <span>Programs by FreeEducation</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Choose your <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">learning path</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Explore practical courses and find a path that helps you build useful skills at your own pace.
            </p>

            <div className="mx-auto mt-7 flex max-w-2xl flex-col gap-3 sm:flex-row">
              <label className="flex min-w-0 flex-1 items-center gap-3 rounded-md border border-slate-800 bg-[#111720] px-4 py-3 text-slate-400 focus-within:border-blue-500">
                <FiSearch className="h-5 w-5 shrink-0" />
                <input
                  type="search"
                  aria-label="Search courses"
                  placeholder="Search courses, topics, instructors..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
              </label>
              <label className="sr-only" htmlFor="course-category-filter">Filter courses by category</label>
              <select
                id="course-category-filter"
                aria-label="Filter courses by category"
                value={selectedCategory}
                onChange={(event) => {
                  const nextSearchParams = new URLSearchParams(searchParams);
                  if (event.target.value) {
                    nextSearchParams.set("category", event.target.value);
                  } else {
                    nextSearchParams.delete("category");
                  }
                  setSearchParams(nextSearchParams);
                }}
                className="min-h-11 rounded-md border border-slate-800 bg-[#111720] px-3 text-sm text-slate-200 outline-none transition focus:border-blue-500 sm:w-52"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category.toLowerCase()}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          <section className="mt-12" aria-labelledby="all-courses-heading">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="all-courses-heading" className="text-xl font-bold text-slate-100 sm:text-2xl">All courses</h2>
                <p className="mt-1 text-sm text-slate-400">Browse the full course library.</p>
              </div>
              <span className="rounded-full border border-blue-900/70 bg-blue-950/40 px-3 py-1 text-xs text-blue-300">
                {filteredCourses.length} {filteredCourses.length === 1 ? "course" : "courses"}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredCourses.map((course) => (
                    <article key={course._id} className="group h-full overflow-hidden rounded-lg border border-slate-800 bg-[#0d1119] transition hover:-translate-y-1 hover:border-blue-500/60">
                      <Link
                        to="/course/description"
                        state={{ ...course }}
                        className="flex h-full flex-col"
                        aria-label={`View ${course.title}`}
                      >
                        <div className="aspect-[16/9] overflow-hidden bg-gradient-to-br from-blue-900/60 to-slate-950">
                          {course.thumbnail?.secure_url ? (
                            <img
                              src={course.thumbnail.secure_url}
                              alt={course.title}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-blue-300">
                              <FiBookOpen className="h-10 w-10" />
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col p-4">
                          <span className="rounded-full border border-slate-700 px-2.5 py-1 text-xs text-slate-300">
                            {course.category}
                          </span>
                          <h3 className="mt-3 line-clamp-2 min-h-12 text-base font-semibold text-slate-100">
                            {course.title}
                          </h3>
                          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-400">
                            {course.description}
                          </p>

                          <div className="mt-auto">
                            <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs text-slate-400">
                              <span className="truncate">{course.createdBy}</span>
                              <span className="shrink-0">
                                {course.numberOfLectures || 0} {course.numberOfLectures === 1 ? "lecture" : "lectures"}
                              </span>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-3">
                              <p className="text-sm font-semibold text-blue-300">
                                {Number(course.price ?? 0) > 0
                                  ? `₹${Number(course.price).toLocaleString("en-IN")}`
                                  : "Free"}
                              </p>
                              <span className="text-sm font-semibold text-blue-300 transition group-hover:text-blue-200">View course <span aria-hidden="true">→</span></span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </article>
              ))}
            </div>
          </section>

          {filteredCourses.length === 0 && (
            <div className="mt-16 rounded-xl border border-slate-800 bg-[#0d1119] px-6 py-12 text-center">
              <FiBookOpen className="mx-auto h-9 w-9 text-slate-500" />
              <p className="mt-4 text-base font-medium text-slate-200">No courses found</p>
              <p className="mt-2 text-sm text-slate-400">Try another search or browse all available courses.</p>
              {(searchTerm || selectedCategory) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSearchParams({});
                  }}
                  className="mt-5 rounded-md border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-blue-500 hover:text-white"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </section>
      </main>
    </Layout>
  );
};

export default Courses;
