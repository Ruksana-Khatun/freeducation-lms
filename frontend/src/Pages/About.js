import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiBookOpen, FiCompass, FiHeart, FiUsers } from "react-icons/fi";
import Layout from "../Layout/Layout";
import aboutMainImage from "../Assets/Images/aboutMainImage.png";

const educationQuotes = [
  { author: "Nelson Mandela", text: "Education is the most powerful tool you can use to change the world." },
  { author: "A. P. J. Abdul Kalam", text: "Learning gives creativity, creativity leads to thinking, thinking provides knowledge, knowledge makes you great." },
  { author: "Albert Einstein", text: "Education is not the learning of facts, but the training of the mind to think." },
  { author: "Steve Jobs", text: "Innovation distinguishes between a leader and a follower." },
  { author: "Ruksana Sultan", text: "Be unique, be an original. Live your life the way you want to live." },
];

const About = () => {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const quote = educationQuotes[quoteIndex];

  const changeQuote = (direction) => {
    setQuoteIndex((current) => (current + direction + educationQuotes.length) % educationQuotes.length);
  };

  return (
    <Layout>
      <div className="bg-[#080b12] px-4 py-8 text-slate-100 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-10">
          <section className="grid items-center gap-6 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#111b2d] to-[#111720] p-6 sm:p-10 md:grid-cols-2">
            <div>
              <h1 className="text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
                About FreeEducation
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
                FreeEducation is a learning platform for exploring practical courses at your own pace.
                Discover lessons, keep track of your progress and build skills through structured learning.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/courses" className="ui-primary-button">Explore courses <FiArrowRight aria-hidden="true" /></Link>
                <Link to="/contact" className="ui-secondary-button">Contact us</Link>
              </div>
            </div>
            <img src={aboutMainImage} alt="Illustration of a tree of learning"
              className="mx-auto w-full max-w-xs object-contain sm:max-w-sm" />
          </section>

          <section aria-labelledby="about-learning" className="rounded-2xl border border-blue-800/40 bg-[#111720] p-6 sm:p-8">
            <h2 id="about-learning" className="text-2xl font-bold text-white">How learning works</h2>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {[
                ["Explore courses", "Browse the library and review course details before choosing a course."],
                ["Study at your pace", "Watch lessons, save notes and bookmarks, and practice with available quizzes."],
                ["Track your progress", "Return to your learning profile to see completed lessons and earned certificates."],
              ].map(([title, description], index) => (
                <article key={title} className="rounded-xl border border-slate-800 bg-[#080b12] p-4">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/15 text-sm font-semibold text-blue-300">{index + 1}</span>
                  <h3 className="mt-3 font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="about-mission">
            <h2 id="about-mission" className="text-2xl font-bold">Our mission</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {[
                { title: "Affordable education", icon: FiHeart, text: "Make learning more accessible through free and paid courses." },
                { title: "Practical skills", icon: FiBookOpen, text: "Help learners build knowledge through structured lessons and practice." },
                { title: "Shared knowledge", icon: FiUsers, text: "Give teachers and learners a place to share ideas and skills." },
              ].map(({ title, icon: Icon, text }) => (
                <article key={title} className="rounded-xl border border-white/10 bg-[#111720] p-5">
                  {React.createElement(Icon, { className: "h-6 w-6 text-blue-300", "aria-hidden": true })}
                  <h3 className="mt-3 font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{text}</p>
                </article>
              ))}
            </div>
          </section>

          <section aria-label="Education quotes" className="rounded-xl border border-white/10 bg-[#111720] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-semibold"><FiCompass className="text-blue-300" /> Education quotes</h2>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => changeQuote(-1)} aria-label="Previous quote" className="ui-secondary-button"><FiArrowLeft /></button>
                <button type="button" onClick={() => changeQuote(1)} aria-label="Next quote" className="ui-secondary-button"><FiArrowRight /></button>
              </div>
            </div>
            <blockquote className="mt-3 text-lg leading-7 text-slate-200">“{quote.text}”</blockquote>
            <p className="mt-2 text-sm text-slate-400">{quote.author} · {quoteIndex + 1} of {educationQuotes.length}</p>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default About;
