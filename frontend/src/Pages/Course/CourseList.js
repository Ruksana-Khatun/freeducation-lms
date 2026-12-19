import React, { useEffect, useMemo, useState } from "react";
import { FiBookOpen, FiSearch } from "react-icons/fi";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Layout from "../../Layout/Layout";
import { getAllCourses } from "../../Redux/courseSlice";
import logo from "../../Assets/Images/QuotesPersonalityImage/logo.webp";
import CatalogCourseCard from "../../Components/CatalogCourseCard";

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
        <section className="mx-auto max-w-7xl">
          <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-[#14213b] via-[#101720] to-[#0b1018] px-5 py-9 text-left sm:px-10 sm:py-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-[#111720] px-3 py-1.5 text-xs text-slate-300">
              <img src={logo} alt="" className="h-6 w-6 rounded-full bg-white object-cover" />
              <span>Programs by FreeEducation</span>
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Choose your <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">learning path</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
              Explore practical courses and find a path that helps you build useful skills at your own pace.
            </p>

            <div className="mt-7 flex max-w-2xl flex-col gap-3 sm:flex-row">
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

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course) => (
                <CatalogCourseCard key={course._id} course={course} />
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
