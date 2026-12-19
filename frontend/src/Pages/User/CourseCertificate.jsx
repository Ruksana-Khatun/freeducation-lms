import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Layout from "../../Layout/Layout";
import axiosInstance from "../../Helper/axiosInstance";

const CourseCertificate = () => {
  const { courseId } = useParams();
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [issuing, setIssuing] = useState(false);

  useEffect(() => {
    let active = true;
    setStatus(null);
    setError("");
    axiosInstance.get(`/certificates/${courseId}`)
      .then((response) => { if (active) setStatus(response.data); })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Could not load certificate status");
      });
    return () => { active = false; };
  }, [courseId]);

  const issueCertificate = async () => {
    setIssuing(true);
    setError("");
    try {
      const response = await axiosInstance.post(`/certificates/${courseId}`);
      setStatus((previous) => ({ ...previous, certificate: response.data.certificate }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not issue certificate");
    } finally {
      setIssuing(false);
    }
  };

  const certificate = status?.certificate;
  return (
    <Layout>
      <main className="mx-auto min-h-[75vh] max-w-3xl px-4 py-10 text-white">
        <Link to="/user/profile" className="text-sm font-semibold text-blue-300 print:hidden">Back to profile</Link>
        <h1 className="mt-4 text-2xl font-bold print:hidden">Course certificate</h1>
        {error && <p role="alert" className="mt-4 text-red-300 print:hidden">{error}</p>}
        {!status && !error && <p className="mt-4 text-slate-400">Loading certificate status…</p>}
        {status && !certificate && (
          <section className="mt-5 rounded-xl border border-slate-800 bg-[#0d1119] p-6">
            <p className="text-lg font-semibold">{status.eligible ? "Your certificate is ready" : "Certificate not yet available"}</p>
            <p className="mt-2 text-slate-400">
              {status.completedCount} of {status.totalLessons} lessons completed. Required progress {status.requiredPercentage}%.
            </p>
            {status.eligible && (
              <button disabled={issuing} onClick={issueCertificate} className="mt-5 rounded-md bg-blue-600 px-5 py-3 font-semibold disabled:opacity-60">
                {issuing ? "Issuing…" : "Get certificate"}
              </button>
            )}
          </section>
        )}
        {certificate && (
          <>
            <section className="mt-5 rounded-xl border-2 border-blue-500 bg-[#0d1119] p-8 text-center print:bg-white print:text-black">
              <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">FreeEducation</p>
              <h2 className="mt-5 text-3xl font-bold">Certificate of completion</h2>
              <p className="mt-6 text-slate-400">This certifies that</p>
              <p className="mt-2 text-2xl font-bold">{certificate.learnerName}</p>
              <p className="mt-4 text-slate-400">completed the requirements for</p>
              <p className="mt-2 text-xl font-semibold">{certificate.courseTitle}</p>
              <p className="mt-6 text-sm text-slate-400">Issued {new Date(certificate.createdAt).toLocaleDateString()}</p>
              <p className="mt-2 break-all text-xs text-slate-400">Certificate ID {certificate._id}</p>
            </section>
            <button onClick={() => window.print()} className="mt-4 rounded-md bg-blue-600 px-5 py-3 font-semibold print:hidden">Print or save as PDF</button>
          </>
        )}
      </main>
    </Layout>
  );
};

export default CourseCertificate;
