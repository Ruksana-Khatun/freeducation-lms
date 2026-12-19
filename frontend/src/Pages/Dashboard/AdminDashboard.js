import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import { Bar } from "react-chartjs-2";
import { FiUsers, FiBookOpen, FiCreditCard, FiDollarSign, FiPlus } from "react-icons/fi";
import Layout from "../../Layout/Layout";
import AdminLearningProgress from "./AdminLearningProgress";
import AdminLearners from "./AdminLearners";
import AdminCourses from "./AdminCourses";
import AdminPayments from "./AdminPayments";
import axiosInstance from "../../Helper/axiosInstance";
import { deleteCourse, getAllCourses } from "../../Redux/courseSlice";
import { getStatsData } from "../../Redux/statSlice";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { allUsersCount, subscribedUsersCount } = useSelector((state) => state.stat);
  const [paymentReport, setPaymentReport] = useState(null);
  const [reportFailed, setReportFailed] = useState(false);
  const [reportAttempt, setReportAttempt] = useState(0);
  const courses = useSelector((state) => state.course.coursesData) || [];

  useEffect(() => {
    dispatch(getAllCourses());
    dispatch(getStatsData());
  }, [dispatch]);

  useEffect(() => {
    let active = true;
    setReportFailed(false);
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

  const metrics = [
    { label: "Registered users", value: allUsersCount ?? 0, icon: FiUsers, color: "text-blue-400", background: "bg-blue-500/10" },
    { label: "Subscribed users", value: subscribedUsersCount ?? 0, icon: FiUsers, color: "text-emerald-400", background: "bg-emerald-500/10" },
    { label: "Total courses", value: courses.length, icon: FiBookOpen, color: "text-violet-400", background: "bg-violet-500/10" },
    { label: "Payments", value: paymentReport?.paymentCount ?? "—", icon: FiCreditCard, color: "text-amber-400", background: "bg-amber-500/10" },
    { label: "Received revenue", value: paymentReport ? "₹" + paymentReport.revenue.toLocaleString("en-IN") : "—", icon: FiDollarSign, color: "text-emerald-400", background: "bg-emerald-500/10" },
  ];

  const salesData = {
    labels: months,
    datasets: [{
      label: "Revenue (₹)",
      data: paymentReport?.monthlyRevenue || [],
      backgroundColor: "#3b82f6",
      borderRadius: 5,
      maxBarThickness: 32,
    }],
  };

  return (
    <Layout>
      <main className="min-h-screen bg-[#080b12] px-4 py-8 text-slate-100 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl space-y-8">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-slate-400">Manage courses and review platform activity.</p>
            </div>
            <button onClick={createCourse} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400">
              <FiPlus size={18} /> Create course
            </button>
          </header>

          <section aria-label="Dashboard overview" className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {metrics.map(({ label, value, icon: Icon, color, background }) => (
              <article key={label} className="rounded-xl border border-slate-800 bg-[#111720] p-4 sm:p-5">
                <span className={`inline-flex rounded-lg p-2 ${color} ${background}`}><Icon size={20} /></span>
                <p className="mt-4 break-words text-2xl font-bold">{value}</p>
                <p className="mt-1 text-sm text-slate-400">{label}</p>
              </article>
            ))}
          </section>

          <AdminLearners />

          {reportFailed && (
            <p role="alert" className="text-sm text-amber-300">
              Could not load revenue summary. <button onClick={() => setReportAttempt(reportAttempt + 1)} className="text-blue-300">Retry</button>
            </p>
          )}
          <AdminPayments report={paymentReport} />

          <section className="rounded-xl border border-slate-800 bg-[#111720] p-5">
            <h2 className="text-lg font-semibold">Monthly revenue</h2>
            <p className="mt-1 text-sm text-slate-400">Received revenue for {paymentReport?.year || "the current year"} (UTC).</p>
            <div className="mt-5 h-56 sm:h-64">
              <Bar data={salesData} options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { ticks: { color: "#94a3b8" }, grid: { display: false } },
                  y: { beginAtZero: true, ticks: { color: "#94a3b8" }, grid: { color: "#253044" } },
                },
              }} />
            </div>
          </section>

          <AdminCourses courses={courses} onDelete={deleteSelectedCourse} />

          <AdminLearningProgress />
        </div>
      </main>
    </Layout>
  );
};

export default AdminDashboard;
