import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FiUsers, FiBookOpen, FiCreditCard, FiDollarSign, FiPlus, FiGrid, FiBarChart2, FiAward } from "react-icons/fi";
import Layout from "../../Layout/Layout";
import AdminLearningProgress from "./AdminLearningProgress";
import AdminLearners from "./AdminLearners";
import AdminCourses from "./AdminCourses";
import AdminPayments from "./AdminPayments";
import AdminRevenueChart from "./AdminRevenueChart";
import AdminCertificates from "./AdminCertificates";
import axiosInstance from "../../Helper/axiosInstance";
import { deleteCourse, getAllCourses } from "../../Redux/courseSlice";
import { getStatsData } from "../../Redux/statSlice";



const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { allUsersCount, subscribedUsersCount } = useSelector((state) => state.stat);
  const [paymentReport, setPaymentReport] = useState(null);
  const [reportFailed, setReportFailed] = useState(false);
  const [reportAttempt, setReportAttempt] = useState(0);
  const [activeSection, setActiveSection] = useState(() => window.location.hash.slice(1) || "overview");
  const courses = useSelector((state) => state.course.coursesData) || [];

  useEffect(() => {
    dispatch(getAllCourses());
    dispatch(getStatsData());
  }, [dispatch]);

  useEffect(() => {
    const updateSection = () => setActiveSection(window.location.hash.slice(1) || "overview");
    window.addEventListener("hashchange", updateSection);
    return () => window.removeEventListener("hashchange", updateSection);
  }, []);

  useEffect(() => {
    let active = true;
    axiosInstance.get("/admin/payments/report")
      .then((response) => { if (active) setPaymentReport(response.data); })
      .catch(() => { if (active) setReportFailed(true); });
    return () => { active = false; };
  }, [reportAttempt]);

  const createCourse = () => {
    navigate("/course/create", {
      state: {
        initialCourseData: {
          newCourse: true, title: "", category: "", price: "",
          createdBy: "", description: "", thumbnail: undefined, previewImage: "",
        },
      },
    });
  };

  const deleteSelectedCourse = async (id) => {
    if (!window.confirm("Are you sure you want to delete the course?")) return;
    const result = await dispatch(deleteCourse(id));
    if (result.payload?.success) dispatch(getAllCourses());
  };

  const retryReport = () => {
    setReportFailed(false);
    setReportAttempt((attempt) => attempt + 1);
  };

  const metrics = [
    { label: "Registered users", value: allUsersCount ?? 0, icon: FiUsers, color: "text-blue-400", background: "bg-blue-500/10" },
    { label: "Subscribed users", value: subscribedUsersCount ?? 0, icon: FiUsers, color: "text-emerald-400", background: "bg-emerald-500/10" },
    { label: "Total courses", value: courses.length, icon: FiBookOpen, color: "text-violet-400", background: "bg-violet-500/10" },
    { label: "Payments", value: paymentReport?.paymentCount ?? "—", icon: FiCreditCard, color: "text-amber-400", background: "bg-amber-500/10" },
    { label: "Received revenue", value: paymentReport ? "₹" + paymentReport.revenue.toLocaleString("en-IN") : "—", icon: FiDollarSign, color: "text-emerald-400", background: "bg-emerald-500/10" },
  ];

  const dashboardSections = [
    { id: "overview", label: "Overview", icon: FiGrid },
    { id: "learners", label: "Students", icon: FiUsers },
    { id: "courses", label: "Courses", icon: FiBookOpen },
    { id: "payments", label: "Payments", icon: FiCreditCard },
    { id: "revenue", label: "Revenue", icon: FiBarChart2 },
    { id: "learning", label: "Learning analytics", icon: FiBarChart2 },
    { id: "certificates", label: "Certificates", icon: FiAward },
  ];

  return (
    <Layout>
      <main className="min-h-screen bg-[#080b12] px-4 py-8 text-slate-100 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl xl:grid xl:grid-cols-[220px_minmax(0,1fr)] xl:items-start xl:gap-8">
          <aside className="mb-6 min-w-0 rounded-xl border border-slate-800 bg-[#111720] p-3 xl:sticky xl:top-20 xl:mb-0">
            <nav aria-label="Admin dashboard sections" className="flex gap-2 overflow-x-auto pb-1 xl:flex-col xl:pb-0">
              {dashboardSections.map(({ id, label, icon: Icon }) => (
                <a key={id} href={`#${id}`} aria-current={activeSection === id ? "location" : undefined}
                  className={`flex min-h-[44px] shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-blue-500/10 hover:text-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 ${activeSection === id ? "bg-blue-500/15 text-blue-300" : "text-slate-300"}`}>
                  {React.createElement(Icon, { size: 18, "aria-hidden": true })} {label}
                </a>
              ))}
            </nav>
          </aside>
          <div id="overview" className="min-w-0 scroll-mt-20 space-y-6">
          <header className="flex w-full flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-blue-600/70 border-l-4 border-l-blue-400 bg-[#203956] px-5 py-4 sm:px-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-slate-400">Manage courses and review platform activity.</p>
            </div>
            <button onClick={createCourse} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400">
              <FiPlus size={18} /> Create course
            </button>
          </header>

          <section aria-label="Dashboard overview" className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-5">
            {metrics.map(({ label, value, icon: Icon, color, background }) => (
              <article key={label} className="rounded-xl border border-slate-800 bg-[#111720] p-4 sm:p-5">
                <span className={`inline-flex rounded-lg p-2 ${color} ${background}`}>{React.createElement(Icon, { size: 20 })}</span>
                <p className="mt-4 break-words text-2xl font-bold">{value}</p>
                <p className="mt-1 text-sm text-slate-400">{label}</p>
              </article>
            ))}
          </section>

          <AdminLearners />

          <div id="courses" className="scroll-mt-20"><AdminCourses courses={courses} onDelete={deleteSelectedCourse} /></div>

          {reportFailed && (
            <p role="alert" className="text-sm text-amber-300">
              Could not load revenue summary. <button onClick={retryReport} className="text-blue-300">Retry</button>
            </p>
          )}
          <div id="payments" className="scroll-mt-20"><AdminPayments report={paymentReport} /></div>

          <div id="revenue" className="scroll-mt-20"><AdminRevenueChart report={paymentReport} failed={reportFailed} onRetry={retryReport} /></div>

          <div id="learning" className="scroll-mt-20"><AdminLearningProgress /></div>
          <div id="certificates" className="scroll-mt-20"><AdminCertificates /></div>
          </div>
        </div>
      </main>
    </Layout>
  );
};

export default AdminDashboard;
