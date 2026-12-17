import React, { useState } from "react";
import { toast } from "react-hot-toast";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../../Layout/Layout";
import { forgetPassword } from "../../Redux/authSlice";

const ForgetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  // function to handle submit
  const handleFormSubmit = async (event) => {
    event.preventDefault();

    // checking for the empty field
    if (!email) {
      toast.error("All fields are mandatory");
      return;
    }

    // email validation using regex
    if (!email.match(/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/)) {
      toast.error("Invalid email id");
      return;
    }

    // calling the api from auth slice
    const res = await dispatch(forgetPassword(email));

    // clearing the input fields
    setEmail("");
  };

  return (
    <Layout>
      {/* forget password container */}
      <div className="flex items-center justify-center min-h-[90vh] bg-[#080b12] px-4 py-10 text-slate-100">
        {/* forget password card */}
        <form
          onSubmit={handleFormSubmit}
          className="flex w-full max-w-sm flex-col justify-center gap-6 rounded-xl border border-slate-800 bg-[#10151f] p-6 text-slate-100 shadow-xl shadow-black/30"
        >
          <h1 className="text-center text-2xl sm:text-3xl font-bold">
            Forget Password
          </h1>

          <p>
            Enter your registered email, we will send you a verification link on
            your registered email from which you can reset your password
          </p>

          <div className="flex flex-col gap-1">
            <input
              required
              type="email"
              name="email"
              id="email"
              placeholder="Enter your registered email"
              className="rounded-md border border-slate-700 bg-[#080b12] px-3 py-2 text-slate-100 outline-none placeholder:text-slate-500 focus:border-blue-500"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <button
            className="w-full rounded-md bg-gradient-to-r from-blue-500 to-blue-700 py-2.5 text-lg font-semibold text-white shadow-lg shadow-blue-950/40 transition hover:brightness-110 cursor-pointer"
            type="submit"
          >
            Get Verification Link
          </button>

          <p className="text-center">
            Already have an account ?{" "}
            <Link to={"/login"} className="cursor-pointer text-blue-300 transition hover:text-blue-200">
              Login
            </Link>
          </p>
        </form>
      </div>
    </Layout>
  );
};

export default ForgetPassword;
