import React from "react";
import { Link } from "react-router-dom";
import { BsFacebook, BsInstagram, BsLinkedin, BsTwitter } from "react-icons/bs";
import logo from "../Assets/Images/QuotesPersonalityImage/logo.webp";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/5 bg-[#060910] px-5 py-12 text-slate-300 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 rounded-xl border border-slate-800/80 bg-[#0c1019] p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-lg font-bold text-blue-400">
            <img src={logo} alt="FreeEducation logo" className="h-8 w-8 rounded-full bg-white object-cover" />
            FreeEducation
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
            Learn through practical courses, build useful skills, and keep moving toward your goals.
          </p>
          <div className="mt-5 flex gap-4 text-lg text-slate-400">
            <a aria-label="Facebook" className="transition hover:text-blue-400" href="https://www.facebook.com/"><BsFacebook /></a>
            <a aria-label="Instagram" className="transition hover:text-blue-400" href="https://www.instagram.com/"><BsInstagram /></a>
            <a aria-label="Twitter" className="transition hover:text-blue-400" href="https://www.twitter.com/"><BsTwitter /></a>
            <a aria-label="LinkedIn" className="transition hover:text-blue-400" href="https://www.linkedin.com/in/ruksana-khatun/"><BsLinkedin /></a>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">Explore</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
            <Link className="hover:text-blue-300" to="/courses">All courses</Link>
            <Link className="hover:text-blue-300" to="/about">About us</Link>
            <Link className="hover:text-blue-300" to="/contact">Contact</Link>
            <Link className="hover:text-blue-300" to="/terms">Terms &amp; conditions</Link>
            <Link className="hover:text-blue-300" to="/privacy">Privacy policy</Link>
            <Link className="hover:text-blue-300" to="/refund">Refund &amp; cancellation</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">Your account</h2>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-400">
            <Link className="hover:text-blue-300" to="/login">Log in</Link>
            <Link className="hover:text-blue-300" to="/signup">Create account</Link>
            <Link className="hover:text-blue-300" to="/forgetpassword">Reset password</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">Keep learning</h2>
          <p className="mt-4 text-sm leading-6 text-slate-400">Browse the course library and find your next learning path.</p>
          <Link to="/courses" className="mt-4 inline-flex rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500">Browse courses</Link>
        </div>
      </div>
      <p className="mx-auto mt-6 max-w-6xl text-center text-xs text-slate-500">© {year} FreeEducation. All rights reserved.</p>
    </footer>
  );
};

export default Footer;
