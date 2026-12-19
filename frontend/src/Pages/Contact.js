import React, { useState } from "react";
import { FiMail } from "react-icons/fi";
import axiosInstance from "../Helper/axiosInstance";
import Layout from "../Layout/Layout";

const Contact = () => {
  const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL?.trim();
  const [submission, setSubmission] = useState({ state: "idle", message: "" });
  const [userInput, setUserInput] = useState({
    name: "",
    email: "",
    message: "",
  });

  // function to handle the input change
  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setUserInput({ ...userInput, [name]: value });
  };

  // function to send form data to backend
  const handleFormSubmit = async (event) => {
    event.preventDefault();
    // check for empty fields
    if (!userInput.email || !userInput.name || !userInput.message) {
      setSubmission({ state: "error", message: "Please complete all fields." });
      return;
    }

    // email validation using regex
    if (
      !userInput.email.match(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/)
    ) {
      setSubmission({ state: "error", message: "Please enter a valid email address." });
      return;
    }

    try {
      setSubmission({ state: "sending", message: "" });
      const response = await axiosInstance.post("/contact", { ...userInput });

      // clearing the input fields after successfull submission of form
      if (response?.data?.success) {
        setSubmission({ state: "success", message: "Your message has been sent." });
        setUserInput({
          name: "",
          email: "",
          message: "",
        });
      } else {
        setSubmission({ state: "error", message: "Could not send your message. Please try again." });
      }
    } catch (error) {
      setSubmission({ state: "error", message: "Could not send your message. Please try again." });
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-[#080b12] px-5 py-10 text-white sm:px-8 sm:py-14">
        <div className="mx-auto max-w-3xl">
          <section className="pb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">Student support</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">
              Need <span className="text-blue-500">help?</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">
              Have a question about your courses or learning on FreeEducation?{" "}
              {supportEmail
                ? <>Email us at <a href={`mailto:${supportEmail}`} className="font-semibold text-blue-400">{supportEmail}</a> or send us a message below.</>
                : "Send us a message using the form below and we’ll get back to you."}
            </p>
            {supportEmail && (
              <a href={`mailto:${supportEmail}`} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-200">
                <FiMail aria-hidden="true" /> Email support
              </a>
            )}
          </section>
        <form
          onSubmit={handleFormSubmit}
          className="flex w-full flex-col gap-5 rounded-xl border border-slate-800 bg-[#0d1119] p-6 text-white shadow-xl shadow-black/20 sm:p-8"
        >
          <h2 className="text-2xl font-semibold">
            Send a message
          </h2>
          <div className="flex flex-col w-full gap-1">
            <label className="text-xl font-semibold" htmlFor="name">
              Name
            </label>
            <input
              className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2.5 outline-none placeholder:text-slate-500 focus:border-blue-500"
              id="name"
              type="text"
              name="name"
              placeholder="Enter your name"
              value={userInput.name}
              onChange={handleInputChange}
            />
          </div>

          <div className="flex flex-col w-full gap-1">
            <label className="text-xl font-semibold" htmlFor="email">
              Email
            </label>
            <input
              className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2.5 outline-none placeholder:text-slate-500 focus:border-blue-500"
              id="email"
              type="email"
              name="email"
              placeholder="Enter the email"
              value={userInput.email}
              onChange={handleInputChange}
            />
          </div>

          <div className="flex flex-col w-full gap-1">
            <label className="text-xl font-semibold" htmlFor="message">
              Message
            </label>
            <textarea
              className="h-40 resize-none rounded-md border border-slate-700 bg-[#080b12] px-3 py-2.5 outline-none placeholder:text-slate-500 focus:border-blue-500"
              name="message"
              id="message"
              placeholder="Enter your message"
              value={userInput.message}
              onChange={handleInputChange}
            ></textarea>
          </div>

          <button
            disabled={submission.state === "sending"}
            className="w-full cursor-pointer rounded-md bg-gradient-to-r from-blue-500 to-blue-700 py-3 text-lg font-semibold transition hover:brightness-110"
            type="submit"
          >
            {submission.state === "sending" ? "Sending…" : "Send message"}
          </button>
          {submission.message && (
            <p role="status" className={submission.state === "error" ? "text-sm text-red-300" : "text-sm text-emerald-300"}>
              {submission.message}
            </p>
          )}
        </form>
        </div>
      </div>
    </Layout>
  );
};

export default Contact;
