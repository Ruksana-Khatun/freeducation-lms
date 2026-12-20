import React from "react";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import { Bar } from "react-chartjs-2";
import { FiBarChart2 } from "react-icons/fi";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const formatRupees = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

const AdminRevenueChart = ({ report, failed, onRetry }) => {
  const amounts = report?.monthlyRevenue || [];
  const yearlyRevenue = amounts.reduce((sum, amount) => sum + amount, 0);
  const currentMonth = new Date().getUTCMonth();
  const bestAmount = Math.max(0, ...amounts);
  const bestMonth = bestAmount > 0 ? months[amounts.indexOf(bestAmount)] : "—";
  const chartData = {
    labels: months,
    datasets: [{
      label: "Received revenue",
      data: amounts,
      backgroundColor: "#3b82f6",
      hoverBackgroundColor: "#60a5fa",
      borderRadius: 6,
      maxBarThickness: 34,
    }],
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#111720] p-5 sm:p-6">
      <div className="-mx-5 -mt-5 rounded-t-xl border-b-2 border-blue-600/70 border-l-4 border-l-blue-400 bg-[#203956] px-5 py-4 sm:-mx-6 sm:-mt-6 sm:px-6">
        <h2 className="text-2xl font-bold tracking-tight text-white">Monthly revenue</h2>
        <p className="mt-1 text-sm text-slate-400">
          {report ? `Received payments in ${report.year} · UTC` : "Revenue from paid and active records."}
        </p>
      </div>
      {failed ? (
        <div role="alert" className="mt-5 rounded-lg border border-amber-800/60 bg-amber-500/5 p-4 text-sm text-amber-300">
          Revenue could not be loaded. <button onClick={onRetry} className="ml-2 rounded-md border border-slate-700 px-3 py-1.5 text-blue-300">Retry</button>
        </div>
      ) : !report ? (
        <p className="mt-5 text-sm text-slate-400">Loading revenue…</p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              ["Year total", formatRupees(yearlyRevenue)],
              [`${months[currentMonth]} revenue`, formatRupees(amounts[currentMonth] || 0)],
              ["Highest month", bestMonth],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-slate-800 bg-[#080b12] p-4">
                <p className="text-xs text-slate-400">{label}</p>
                <p className="mt-2 text-xl font-semibold text-slate-100">{value}</p>
              </div>
            ))}
          </div>
          {yearlyRevenue > 0 ? (
            <div className="mt-6 h-60 sm:h-72">
              <Bar data={chartData} role="img" aria-label="Monthly received revenue chart" options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: { callbacks: { label: (context) => formatRupees(context.raw) } },
                },
                scales: {
                  x: { ticks: { color: "#94a3b8" }, grid: { display: false } },
                  y: {
                    beginAtZero: true,
                    ticks: { color: "#94a3b8", callback: (value) => formatRupees(value) },
                    grid: { color: "#253044" },
                  },
                },
              }} />
            </div>
          ) : (
            <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-slate-700 bg-[#0d1119] px-4 py-8 text-center">
              <span className="rounded-xl bg-blue-500/10 p-3 text-blue-300"><FiBarChart2 size={24} /></span>
              <p className="mt-3 font-semibold">No revenue recorded this year</p>
              <p className="mt-1 max-w-md text-sm text-slate-400">
                Monthly bars will appear when paid or active payment records have a value.
              </p>
            </div>
          )}
          <details className="mt-4 rounded-lg border border-slate-800 bg-[#080b12] p-4">
            <summary className="cursor-pointer text-sm font-semibold text-blue-300">View monthly amounts</summary>
            <div className="mt-3 grid grid-cols-2 gap-x-5 sm:grid-cols-3 lg:grid-cols-4">
              {months.map((month, index) => (
                <div key={month} className="flex justify-between gap-2 border-b border-slate-800 py-2 text-sm">
                  <span className="text-slate-400">{month}</span>
                  <span className="font-medium">{formatRupees(amounts[index] || 0)}</span>
                </div>
              ))}
            </div>
          </details>
        </>
      )}
    </section>
  );
};

export default AdminRevenueChart;
