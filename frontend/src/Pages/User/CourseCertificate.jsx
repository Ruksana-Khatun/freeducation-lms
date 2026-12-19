import React, { useEffect, useRef, useState } from "react";
import { FiImage } from "react-icons/fi";
import { downloadCertificateImage } from "./downloadCertificateImage";
import { Link, useParams } from "react-router-dom";
import { createPortal } from "react-dom";
import CertificateArtwork from "./CertificateArtwork";
import "./CourseCertificate.css";
import Layout from "../../Layout/Layout";
import axiosInstance from "../../Helper/axiosInstance";

const CourseCertificate = () => {
  const { courseId } = useParams();
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [issuing, setIssuing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const artworkRef = useRef(null);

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

  const saveImage = async () => {
    if (!artworkRef.current || !certificate) return;
    setDownloading(true);
    setError("");
    try {
      await downloadCertificateImage(artworkRef.current, certificate);
    } catch (downloadError) {
      setError(downloadError.message || "Could not download certificate image");
    } finally {
      setDownloading(false);
    }
  };
  return (
    <Layout>
      <main className="mx-auto min-h-[75vh] max-w-5xl px-4 py-10 text-white">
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
            <div className="mt-5">
              <CertificateArtwork certificate={certificate} artworkRef={artworkRef} />
            </div>
            {createPortal(
              <div className="certificate-print">
                <CertificateArtwork certificate={certificate} />
              </div>,
              document.body
            )}
            <button type="button" onClick={saveImage} disabled={downloading}
              className="mr-3 mt-4 inline-flex items-center gap-2 rounded-md bg-blue-600 px-5 py-3 font-semibold disabled:opacity-60">
              <FiImage aria-hidden="true" /> {downloading ? "Downloading…" : "Download image"}
            </button>
            <button onClick={() => window.print()} className="mt-4 rounded-md bg-blue-600 px-5 py-3 font-semibold print:hidden">Print or save as PDF</button>
          </>
        )}
      </main>
    </Layout>
  );
};

export default CourseCertificate;
