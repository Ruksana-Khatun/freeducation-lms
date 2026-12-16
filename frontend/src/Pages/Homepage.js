import React from "react";
import Layout from "../Layout/Layout";
import aboutMainImage from "../Assets/Images/aboutMainImage.png";
import { Link } from "react-router-dom";

const Homepage = () => {
  return (
    <Layout>
      <div className="min-h-[90vh] px-4 sm:px-8 lg:px-16 pt-10 text-white flex flex-col-reverse lg:flex-row items-center justify-center gap-10">
        {/* left: platform details */}
        <div className="w-full lg:w-1/2 space-y-6 text-center lg:text-left">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold leading-snug">
            Find out best{" "}
            <span className="text-yellow-500 font-bold">Online Courses</span>
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-200 max-w-xl mx-auto lg:mx-0">
            We have a large library of courses taught by highly skilled and
            qualified faculities at a very affordable cost.
          </p>

          {/* buttons */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
            <Link to={"/courses"}>
              <button className="bg-yellow-500 px-5 py-3 rounded-md font-semibold text-base sm:text-lg cursor-pointer hover:bg-yellow-600 transition-all ease-in-out duration-300 w-full sm:w-auto">
                Explore Courses
              </button>
            </Link>
            <Link to={"/contact"}>
              <button className="border border-yellow-500 px-5 py-3 rounded-md font-semibold text-base sm:text-lg cursor-pointer hover:border-yellow-600 transition-all ease-in-out duration-300 w-full sm:w-auto">
                Contact Us
              </button>
            </Link>
          </div>
        </div>

        {/* right: image */}
        <div className="w-full lg:w-1/2 flex items-center justify-center">
          <img
            src={aboutMainImage}
            alt="Homepage main visual"
            className="w-full max-w-md sm:max-w-lg h-auto object-contain"
          />
        </div>
      </div>
    </Layout>
  );
};

export default Homepage;
