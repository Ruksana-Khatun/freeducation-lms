import React, { useState } from "react";
import { toast } from "react-hot-toast";
import axiosInstance from "../Helper/axiosInstance";
import Layout from "../Layout/Layout";

const Contact = () => {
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
      toast.error("All fields are mandatory");
      return;
    }

    // email validation using regex
    if (
      !userInput.email.match(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/)
    ) {
      toast.error("Invalid email id");
      return;
    }

    try {
      const res = axiosInstance.post("/contact", { ...userInput });
      toast.promise(res, {
        loading: "Submitting your message...",
        success: "Form submitted successfully",
        error: "Failed to submit the form",
      });
      const response = await res;

      // clearing the input fields after successfull submission of form
      if (response?.data?.success) {
        setUserInput({
          name: "",
          email: "",
          message: "",
        });
      }
    } catch (error) {
      toast.error("Operation failed...");
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-[#080b12] px-5 py-14 text-white sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <section>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">Contact us</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">We’re here to help.</h1>
            <p className="mt-5 max-w-lg leading-7 text-slate-400">Have a question about courses, your account, or learning on FreeEducation? Send us a message and our team will get back to you.</p>
            <div className="mt-8 rounded-xl border border-slate-800 bg-[#0d1119] p-5">
              <p className="text-sm font-semibold text-white">Need help?</p>
              <p className="mt-2 text-sm text-slate-400">Use the form and include enough detail so we can point you in the right direction.</p>
            </div>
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
            className="w-full cursor-pointer rounded-md bg-gradient-to-r from-blue-500 to-blue-700 py-3 text-lg font-semibold transition hover:brightness-110"
            type="submit"
          >
            Submit
          </button>
        </form>
        </div>
      </div>
    </Layout>
  );
};

export default Contact;
