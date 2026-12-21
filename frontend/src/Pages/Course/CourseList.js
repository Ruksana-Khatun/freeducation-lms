import React, { useEffect, useMemo } from "react";
import { FiBookOpen, FiSearch } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import Layout from "../../Layout/Layout";
import { getAllCourses } from "../../Redux/courseSlice";
import CatalogCourseCard from "../../Components/CatalogCourseCard";
import { getCourseDescriptionText } from "../../Components/courseDescriptionUtils";

const Courses = () => {
  const dispatch = useDispatch();
  const courses = useSelector((state) => state?.course?.coursesData || []);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") || "";

  useEffect(() => {
    dispatch(getAllCourses());
  }, [dispatch]);

  const filteredCourses = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return courses.filter((course) => {
      const searchableText = `${course.title || ""} ${getCourseDescriptionText(course.description || "")} ${course.category || ""} ${course.createdBy || ""}`.toLowerCase();
      const matchesSearch = !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesSearch;
    });
  }, [courses, searchTerm]);

  return (
    <Layout>
      <main className="min-h-screen bg-[#080b12] px-5 pb-16 pt-8 text-white sm:px-8 sm:pt-12">
        <section className="mx-auto max-w-7xl">
          <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-[#14213b] via-[#101720] to-[#0b1018] px-5 py-9 text-left sm:px-10 sm:py-12">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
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
                  onChange={(event) => {
                    const query = event.target.value;
                    setSearchParams(query ? { search: query } : {}, { replace: true });
                  }}
                  className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                />
              </label>
            </div>
          </div>

          <section className="mt-12" aria-labelledby="all-courses-heading">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="all-courses-heading" className="text-xl font-bold text-slate-100 sm:text-2xl">All courses</h2>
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
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchParams({}, { replace: true })}
                  className="ui-secondary-button mt-5"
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
