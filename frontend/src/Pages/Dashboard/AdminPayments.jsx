import React, { useEffect, useState } from "react";
import { FiCreditCard, FiSearch } from "react-icons/fi";
import axiosInstance from "../../Helper/axiosInstance";

const formatAmount = (amount) => `₹${((Number(amount) || 0) / 100).toLocaleString("en-IN")}`;
const formatRevenue = (amount) => `₹${Number(amount || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const AdminPayments = ({ report }) => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [history, setHistory] = useState({ records: [], pageCount: 1 });
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setStatus("loading");
      setLoadError("");
      try {
        const response = await axiosInstance.get("/admin/payments/history", {
          params: { page, search, status: statusFilter, type: typeFilter },
        });
        if (!active) return;
        setHistory(response.data);
        setStatus("loaded");
      } catch (error) {
        if (!active) return;
        setLoadError(error.response?.status
          ? `Could not load payments (HTTP ${error.response.status}). Check the updated backend.`
          : "Could not reach the backend.");
        setStatus("failed");
      }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [page, search, statusFilter, typeFilter, retry]);

  return (
    <section className="rounded-xl border border-slate-800 bg-[#111720]">
      <div className="rounded-t-xl border-b-2 border-blue-600/70 border-l-4 border-l-blue-400 bg-[#203956] p-5 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400"><FiCreditCard size={20} /></span>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Payments and revenue</h2>
            <p className="text-sm text-slate-400">All-time totals. Received revenue includes paid and active records.</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            ["Received revenue", report ? formatRevenue(report.revenue) : "—"],
            ["Received payments", report?.receivedCount ?? "—"],
            ["Other payments", report ? report.paymentCount - report.receivedCount : "—"],
            ["Average received payment", report?.receivedCount ? formatRevenue(report.revenue / report.receivedCount) : "—"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-slate-800 bg-[#080b12] p-3">
              <p className="text-xs text-slate-400">{label}</p>
              <p className="mt-1 text-lg font-semibold">{value}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 p-5">
        <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-slate-400">
          <FiSearch aria-hidden="true" />
          <input aria-label="Search payments by learner" placeholder="Search learner" value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            className="min-w-0 bg-transparent text-sm text-white outline-none" />
        </label>
        <select aria-label="Payment status" value={statusFilter}
          onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}
          className="rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-sm">
          <option value="all">All statuses</option>
          {["paid", "active", "created", "failed", "cancelled"].map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select aria-label="Payment type" value={typeFilter}
          onChange={(event) => { setTypeFilter(event.target.value); setPage(1); }}
          className="rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-sm">
          <option value="all">All types</option>
          <option value="one-time">One-time</option>
          <option value="subscription">Subscription</option>
        </select>
        {(search || statusFilter !== "all" || typeFilter !== "all") && (
          <button onClick={() => { setSearch(""); setStatusFilter("all"); setTypeFilter("all"); setPage(1); }}
            className="rounded-lg px-3 py-2 text-sm text-blue-300 hover:bg-blue-500/10">Clear filters</button>
        )}
      </div>
      {status === "loaded" && <p className="px-5 pb-3 text-xs text-slate-400">{history.count ?? history.records.length} matching payment records · Newest first</p>}
      {status === "loading" && <p className="p-5 text-sm text-slate-400">Loading payments…</p>}
      {status === "failed" && (
        <p role="alert" className="p-5 text-sm text-amber-300">
          {loadError} <button onClick={() => setRetry(retry + 1)} className="text-blue-300">Retry</button>
        </p>
      )}
      {status === "loaded" && (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="bg-[#151e2b] text-slate-400">
                <tr>{["Learner", "Date", "Type", "Amount", "Status"].map((heading) => <th key={heading} className="px-5 py-3 font-medium">{heading}</th>)}</tr>
              </thead>
              <tbody>
                {history.records.map((payment) => (
                  <tr key={payment._id} className="border-t border-slate-800">
                    <td className="px-5 py-3">
                      <p className="font-medium">{payment.userId?.fullName || "Learner unavailable"}</p>
                      {payment.userId?.email && <p className="text-xs text-slate-400">{payment.userId.email}</p>}
                    </td>
                    <td className="px-5 py-3 text-slate-400">{payment.createdAt ? new Date(payment.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                    <td className="px-5 py-3 text-slate-300">{payment.type}</td>
                    <td className="px-5 py-3 font-semibold">{formatAmount(payment.amount)}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs ${["paid", "active"].includes(payment.status) ? "bg-emerald-500/10 text-emerald-300" : "bg-slate-700/50 text-slate-300"}`}>{payment.status || "Unknown"}</span>
                    </td>
                  </tr>
                ))}
                {history.records.length === 0 && <tr><td colSpan={5} className="p-5 text-slate-400">No matching payments.</td></tr>}
              </tbody>
            </table>
          </div>
          {history.pageCount > 1 && (
            <div className="flex justify-end gap-3 border-t border-slate-800 p-4 text-sm">
              <button disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-slate-700 px-3 py-2 disabled:opacity-40">Previous</button>
              <span className="self-center text-slate-400">{page} / {history.pageCount}</span>
              <button disabled={page >= history.pageCount} onClick={() => setPage(page + 1)} className="rounded-lg border border-slate-700 px-3 py-2 disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default AdminPayments;
