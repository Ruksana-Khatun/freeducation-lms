import React from "react";
import { BsFacebook, BsInstagram, BsLinkedin, BsTwitter } from "react-icons/bs";

const Footer = () => {
  const newDate = new Date();
  const year = newDate.getFullYear();

  return (
    <>
      {/* adding the footer */}
      <footer className="w-full py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between px-4 sm:px-8 lg:px-20 text-white bg-gray-800 gap-3 sm:gap-0">
        {/* adding copyright section */}
        <section className="text-sm sm:text-base md:text-lg text-center sm:text-left">
          Copyright {year} | All Rights Reserved
        </section>

        {/* adding the social media section */}
        <section className="flex items-center justify-center gap-4 sm:gap-5 text-xl sm:text-2xl text-white">
          <a
            className="hover:text-yellow-500 transition-all ease-in-out duration-300"
            href="https://www.linkedin.com/in/ruksana-khatun/"
          >
            <BsFacebook />
          </a>
          <a
            className="hover:text-yellow-500 transition-all ease-in-out duration-300"
            href="https://www.linkedin.com/in/ruksana-khatun/"
          >
            <BsInstagram />
          </a>
          <a
            className="hover:text-yellow-500 transition-all ease-in-out duration-300"
            href="https://www.linkedin.com/in/ruksana-khatun/"
          >
            <BsTwitter />
          </a>
          <a
            className="hover:text-yellow-500 transition-all ease-in-out duration-300"
            href="https://www.linkedin.com/in/ruksana-khatun/"
          >
            <BsLinkedin />
          </a>
        </section>
      </footer>
    </>
  );
};

export default Footer;
