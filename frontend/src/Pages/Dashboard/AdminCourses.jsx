import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiBookOpen, FiEdit2, FiPlayCircle, FiSearch, FiTrash2 } from "react-icons/fi";

const AdminCourses = ({ courses, onDelete }) => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const query = search.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => {
    const matchesSearch = [course.title, course.createdBy, course.category]
      .some((value) => value?.toLowerCase().includes(query));
    const isPaid = Number(course.price) > 0;
    const matchesPrice = priceFilter === "all" || (priceFilter === "paid" ? isPaid : !isPaid);
    return matchesSearch && matchesPrice;
  });
  const pageCount = Math.max(1, Math.ceil(filteredCourses.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleCourses = filteredCourses.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const paidCourses = courses.filter((course) => Number(course.price) > 0).length;
  const totalLectures = courses.reduce((count, course) => count + (course.numberOfLectures ?? course.lectures?.length ?? 0), 0);

  return (
    <section className="rounded-xl border border-slate-800 bg-[#111720]">
      <div className="flex w-full flex-wrap items-center justify-between gap-4 rounded-t-xl border-b-2 border-blue-600/70 border-l-4 border-l-blue-400 bg-[#203956] px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Course management</h2>
          <p className="mt-1 text-sm text-slate-400">{filteredCourses.length} of {courses.length} courses</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-slate-400">
            <FiSearch aria-hidden="true" />
            <input aria-label="Search courses" placeholder="Search courses" value={search}
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              className="min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-slate-500" />
          </label>
          <select aria-label="Filter by price" value={priceFilter}
            onChange={(event) => { setPriceFilter(event.target.value); setPage(1); }}
            className="rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-sm text-slate-200">
            <option value="all">All prices</option>
            <option value="free">Free</option>
            <option value="paid">Paid</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 border-b border-slate-800 p-5 sm:grid-cols-4">
        {[["Total courses", courses.length], ["Free courses", courses.length - paidCourses], ["Paid courses", paidCourses], ["Lectures", totalLectures]].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-slate-800 bg-[#080b12] p-3">
            <p className="text-xs text-slate-400">{label}</p>
            <p className="mt-1 text-xl font-semibold text-slate-100">{value}</p>
          </div>
        ))}
      </div>
      <div className="divide-y divide-slate-800">
        {visibleCourses.map((course) => (
          <article key={course._id} className="flex flex-wrap items-center gap-4 p-4 sm:px-5">
            <div className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-800 text-blue-300">
              {course.thumbnail?.secure_url
                ? <img src={course.thumbnail.secure_url} alt="" className="h-full w-full object-cover" />
                : <FiBookOpen size={22} />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="break-words font-semibold">{course.title}</h3>
                <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-xs text-blue-300">
                  {Number(course.price) > 0 ? "Paid" : "Free"}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-400">{course.createdBy || "No instructor"} · {course.numberOfLectures ?? course.lectures?.length ?? 0} lectures</p>
              <p className="mt-1 text-xs text-slate-400">{course.category || "Uncategorized"} · {Number(course.price) > 0 ? `₹${Number(course.price).toLocaleString("en-IN")}` : "Free"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => navigate("/course/create", { state: { initialCourseData: { newCourse: false, ...course } } })}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-blue-300 hover:bg-blue-500/10">
                <FiEdit2 /> Edit
              </button>
              <button onClick={() => navigate("/course/displaylectures", { state: { ...course } })}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-emerald-300 hover:bg-emerald-500/10">
                <FiPlayCircle /> Lectures
              </button>
              <button aria-label={`Delete ${course.title}`} title="Delete course" onClick={() => onDelete(course._id)}
                className="rounded-lg border border-slate-700 p-2 text-red-300 hover:bg-red-500/10">
                <FiTrash2 size={18} />
              </button>
            </div>
          </article>
        ))}
        {visibleCourses.length === 0 && <div className="p-5 text-sm text-slate-400">
          <p>No matching courses.</p>
          {(search || priceFilter !== "all") && <button onClick={() => { setSearch(""); setPriceFilter("all"); setPage(1); }} className="mt-2 text-blue-300 hover:text-blue-200">Clear filters</button>}
        </div>}
      </div>
      {pageCount > 1 && (
        <div className="flex items-center justify-end gap-3 border-t border-slate-800 p-4 text-sm">
          <button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="rounded-lg border border-slate-700 px-3 py-2 disabled:opacity-40">Previous</button>
          <span className="text-slate-400">{currentPage} / {pageCount}</span>
          <button disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-lg border border-slate-700 px-3 py-2 disabled:opacity-40">Next</button>
        </div>
      )}
    </section>
  );
};

export default AdminCourses;
