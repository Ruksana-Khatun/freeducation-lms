import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiBookOpen, FiHome } from "react-icons/fi";
import Layout from "../Layout/Layout";

const NotFound = () => {
  const navigate = useNavigate();

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  return (
    <Layout>
      <section className="flex min-h-[65vh] items-center justify-center bg-[#080b12] px-4 py-12 text-slate-100 sm:px-8">
        <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-blue-800/50 bg-[#111720] text-center shadow-xl shadow-black/20">
          <div className="relative overflow-hidden border-b border-blue-800/40 bg-gradient-to-br from-[#203956] via-[#14243b] to-[#111720] px-6 py-10 sm:py-14">
            <div aria-hidden="true" className="absolute -left-12 top-8 h-32 w-32 rounded-full border border-blue-400/20" />
            <div aria-hidden="true" className="absolute -right-12 bottom-4 h-40 w-40 rounded-full border border-blue-400/20" />
            <p className="text-7xl font-extrabold tracking-tighter text-blue-300 sm:text-9xl" aria-label="Error 404">404</p>
          </div>
          <div className="px-6 py-8 sm:px-10 sm:py-10">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Page not found</h1>
            <p className="mx-auto mt-3 max-w-md text-base leading-7 text-slate-400">
              This page may have moved or the link may be incorrect. Explore the course library or return home.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link to="/" className="ui-primary-button"><FiHome aria-hidden="true" /> Go home</Link>
              <Link to="/courses" className="ui-secondary-button"><FiBookOpen aria-hidden="true" /> Browse courses <FiArrowRight aria-hidden="true" /></Link>
            </div>
            <button type="button" onClick={goBack} className="mt-6 inline-flex items-center gap-2 text-sm text-blue-300 hover:text-blue-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400">
              <FiArrowLeft aria-hidden="true" /> Go back
            </button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
