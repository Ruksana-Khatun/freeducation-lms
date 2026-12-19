import React from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiBookOpen, FiUser } from "react-icons/fi";

const CatalogCourseCard = ({ course }) => {
  const price = Number(course.price ?? 0);
  const lectureCount = course.numberOfLectures || 0;

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#111720] transition duration-200 hover:border-blue-500/60 focus-within:border-blue-500">
      <Link
        to="/course/description"
        state={{ ...course }}
        className="flex h-full flex-col rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
        aria-label={`View ${course.title}`}
      >
        <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-blue-950 to-slate-900">
          {course.thumbnail?.secure_url ? (
            <img src={course.thumbnail.secure_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
          ) : (
            <div className="flex h-full items-center justify-center text-blue-300"><FiBookOpen size={40} /></div>
          )}
          {course.category && (
            <span className="absolute bottom-3 left-3 max-w-[90%] truncate rounded-full border border-white/15 bg-[#080b12]/90 px-3 py-1 text-xs font-medium text-blue-200">
              {course.category}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="line-clamp-2 text-lg font-bold leading-snug text-slate-100">{course.title}</h3>
          {course.description && <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">{course.description}</p>}
          <div className="mt-auto pt-5">
            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-400">
              {course.createdBy && <span className="flex min-w-0 items-center gap-1.5"><FiUser className="shrink-0 text-blue-300" /> <span className="truncate">{course.createdBy}</span></span>}
              <span className="flex items-center gap-1.5"><FiBookOpen className="text-blue-300" /> {lectureCount} {lectureCount === 1 ? "lecture" : "lectures"}</span>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <span className="font-semibold text-slate-100">{price > 0 ? `₹${price.toLocaleString("en-IN")}` : "Free"}</span>
              <span className="flex items-center gap-1 text-sm font-semibold text-blue-300">View course <FiArrowUpRight aria-hidden="true" /></span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
};

export default CatalogCourseCard;
