import React, { useEffect, useState } from "react";
import { FiAward, FiSearch } from "react-icons/fi";
import axiosInstance from "../../Helper/axiosInstance";

const AdminCertificates = () => {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ certificates: [], count: 0, pageCount: 1 });
  const [status, setStatus] = useState("loading");
  const [retry, setRetry] = useState(0);
  const [recentOnly, setRecentOnly] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        let response;
        try {
          response = await axiosInstance.get("/certificates/admin/issued", { params: { page, search } });
        } catch (error) {
          if (error.response?.status !== 404) throw error;
          const progress = await axiosInstance.get("/certificates/admin/progress");
          const matches = (progress.data.recentCertificates || []).filter((certificate) =>
            `${certificate.learnerName} ${certificate.courseTitle}`.toLowerCase().includes(search.trim().toLowerCase())
          );
          response = { data: { certificates: matches, count: matches.length, pageCount: 1 }, recentOnly: true };
        }
        if (!active) return;
        setResult(response.data);
        setRecentOnly(Boolean(response.recentOnly));
        setStatus("loaded");
      } catch (error) {
        if (active) {
          setErrorMessage(error.response?.status
            ? `Could not load certificates (HTTP ${error.response.status}).`
            : "Could not connect to the backend.");
          setStatus("failed");
        }
      }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [page, search, retry]);

  const changePage = (nextPage) => {
    setStatus("loading");
    setPage(nextPage);
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#111720] p-5 sm:p-6">
      <div className="-mx-5 -mt-5 flex flex-wrap items-center justify-between gap-4 rounded-t-xl border-b-2 border-blue-600/70 border-l-4 border-l-blue-400 bg-[#203956] px-5 py-4 sm:-mx-6 sm:-mt-6 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-blue-500/10 p-2 text-blue-300"><FiAward size={20} /></span>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Issued certificates</h2>
            <p className="mt-1 text-sm text-slate-400">Find certificates by learner or course.</p>
          </div>
        </div>
        <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#080b12] px-3 py-2 text-slate-400">
          <FiSearch aria-hidden="true" />
          <input aria-label="Search certificates" placeholder="Search learner or course" value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); setStatus("loading"); }}
            className="min-w-0 bg-transparent text-sm text-white outline-none" />
        </label>
      </div>
      {status === "loading" && <p className="mt-5 text-sm text-slate-400">Loading certificates…</p>}
      {status === "failed" && <p role="alert" className="mt-5 text-sm text-amber-300">
        {errorMessage} <button className="ml-2 text-blue-300" onClick={() => { setStatus("loading"); setRetry(retry + 1); }}>Retry</button>
      </p>}
      {status === "loaded" && <>
        {recentOnly && <p className="mt-4 text-sm text-amber-300">Showing the latest 20 certificates. Restart the updated backend to access the full list.</p>}
        <p className="mt-5 text-xs text-slate-400">{result.count} matching certificates · Newest first</p>
        <div className="mt-3 divide-y divide-slate-800 rounded-lg border border-slate-800 bg-[#080b12]">
          {result.certificates.map((certificate) => (
            <details key={certificate._id} className="p-4">
              <summary className="cursor-pointer text-sm">
                <span className="font-semibold text-slate-100">{certificate.learnerName}</span>
                <span className="ml-2 text-slate-400">· {certificate.courseTitle}</span>
              </summary>
              <div className="mt-3 space-y-1 text-xs text-slate-400">
                <p>Certificate ID · {certificate._id}</p>
                <p>Completion · {certificate.completionPercentage}%</p>
                <p>Issued · {certificate.createdAt ? new Date(certificate.createdAt).toLocaleDateString("en-IN") : "—"}</p>
              </div>
            </details>
          ))}
          {result.certificates.length === 0 && <p className="p-4 text-sm text-slate-400">No matching certificates.</p>}
        </div>
        {result.pageCount > 1 && <div className="mt-4 flex items-center justify-end gap-3 text-sm">
          <button disabled={page === 1} onClick={() => changePage(page - 1)} className="rounded-lg border border-slate-700 px-3 py-2 disabled:opacity-40">Previous</button>
          <span className="text-slate-400">{page} / {result.pageCount}</span>
          <button disabled={page >= result.pageCount} onClick={() => changePage(page + 1)} className="rounded-lg border border-slate-700 px-3 py-2 disabled:opacity-40">Next</button>
        </div>}
      </>}
    </section>
  );
};

export default AdminCertificates;
