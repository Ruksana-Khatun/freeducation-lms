import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FiAward, FiCheckCircle } from "react-icons/fi";
import Layout from "../../Layout/Layout";
import { getMyCourseProgress } from "../../Redux/courseProgressSlice";
import axiosInstance from "../../Helper/axiosInstance";

const Notifications = () => {
  const dispatch = useDispatch();
  const userId = useSelector((state) => state.auth.data?._id);
  const progress = useSelector((state) => state.courseProgress.entries);
  const progressStatus = useSelector((state) => state.courseProgress.overviewStatus);
  const [certificates, setCertificates] = useState([]);
  const [readState, setReadState] = useState(null);
  const [certificateUnavailable, setCertificateUnavailable] = useState(false);
  const storageKey = userId ? `learning-notifications-read:${userId}` : null;

  useEffect(() => {
    dispatch(getMyCourseProgress());
    let active = true;
    axiosInstance.get("/certificates/mine")
      .then((response) => {
        if (active) setCertificates(response.data.certificates || []);
      })
      .catch(() => {
        if (active) setCertificateUnavailable(true);
      });
    return () => { active = false; };
  }, [dispatch]);

  const storedReadIds = useMemo(() => {
    if (!storageKey) return [];
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch {
      return [];
    }
  }, [storageKey]);
  const readIds = readState?.key === storageKey ? readState.ids : storedReadIds;

  const notifications = [
    ...progress.filter((entry) => entry.totalLessons > 0 && entry.completedCount >= entry.totalLessons)
      .map((entry) => ({
        id: `course:${entry.courseId}`,
        title: "Course completed",
        detail: entry.course?.title || "Course",
        date: entry.updatedAt,
        link: "/user/profile",
        icon: FiCheckCircle,
      })),
    ...certificates.map((certificate) => ({
      id: `certificate:${certificate._id}`,
      title: "Certificate issued",
      detail: certificate.courseTitle,
      date: certificate.createdAt,
      link: `/course/certificate/${certificate.courseId}`,
      icon: FiAward,
    })),
  ].sort((first, second) => new Date(second.date || 0) - new Date(first.date || 0));

  const markAllRead = () => {
    const updatedIds = notifications.map((notification) => notification.id);
    setReadState({ key: storageKey, ids: updatedIds });
    if (storageKey) localStorage.setItem(storageKey, JSON.stringify(updatedIds));
  };

  return (
    <Layout>
      <div className="min-h-[75vh] bg-[#080b12] px-4 py-8 text-slate-100 sm:px-6">
        <section className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold">Notifications</h1>
            {notifications.some((notification) => !readIds.includes(notification.id)) && (
              <button type="button" onClick={markAllRead} className="ui-secondary-button">Mark all as read</button>
            )}
          </div>
          <p className="mt-2 text-sm text-slate-400">Course milestones and certificate updates appear here.</p>
          {notifications.length > 0 && (
            <ul className="mt-5 space-y-2">
              {notifications.map(({ id, title, detail, date, link, icon: Icon }) => (
                <li key={id}>
                  <Link to={link} className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#111720] p-4 hover:border-blue-500/60">
                    {React.createElement(Icon, { className: "mt-1 shrink-0 text-blue-300", "aria-hidden": true })}
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{title}</p>
                      <p className="text-sm text-slate-400">{detail}</p>
                      {date && <p className="mt-1 text-xs text-slate-500">{new Date(date).toLocaleDateString()}</p>}
                    </div>
                    {!readIds.includes(id) && <span className="mt-2 h-2 w-2 rounded-full bg-blue-500" aria-label="Unread" />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {notifications.length === 0 && progressStatus === "loading" && <p className="mt-5 text-slate-400">Loading updates…</p>}
          {notifications.length === 0 && progressStatus === "succeeded" && !certificateUnavailable && (
            <p className="mt-5 rounded-xl border border-dashed border-slate-700 p-5 text-sm text-slate-400">No learning updates yet.</p>
          )}
          {(progressStatus === "failed" || certificateUnavailable) && (
            <p className="mt-4 text-sm text-slate-400">Some updates could not be loaded. <button type="button" onClick={() => window.location.reload()} className="text-blue-300">Try again</button></p>
          )}
        </section>
      </div>
    </Layout>
  );
};

export default Notifications;
