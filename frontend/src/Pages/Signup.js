import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useDispatch } from "react-redux";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import Layout from "../Layout/Layout";
import { sendSignupOtp, verifySignupOtp } from "../Redux/authSlice";
import { COUNTRIES, INDIAN_STATES_AND_UTS } from "../Helper/locationData";

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = account details, 2 = 6-digit OTP verification
  const [resendTimer, setResendTimer] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [signupData, setSignupData] = useState({
    country: "India",
    state: "",
    legalName: "",
    address: "",
    fullName: "",
    email: "",
    phone: "",
    password: "",
    otp: "",
  });

  const isIndiaSelected = signupData.country === "India";

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleUserInput = (event) => {
    const { name, value } = event.target;
    setSignupData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleContinue = async (event) => {
    event.preventDefault();

    if (!signupData.fullName.trim() || !signupData.email.trim() || !signupData.password) {
      toast.error("Please fill all required fields");
      return;
    }

    if (!isIndiaSelected && (!signupData.legalName.trim() || !signupData.address.trim())) {
      toast.error("Please enter your full legal name and complete address");
      return;
    }

    if (signupData.fullName.trim().length < 3) {
      toast.error("Name should be at least 3 characters");
      return;
    }

    if (!signupData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (signupData.password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return;
    }

    setIsSubmitting(true);
    try {
      const sendOtpResponse = await dispatch(
        sendSignupOtp({
          fullName: signupData.fullName.trim(),
          email: signupData.email.trim(),
        })
      );
      if (sendOtpResponse?.payload?.success) {
        setStep(2);
        setResendTimer(60);
      }
    } catch {
      // The async thunk displays the request error to the learner.
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setIsSubmitting(true);
    try {
      const resendResponse = await dispatch(
        sendSignupOtp({
          fullName: signupData.fullName.trim(),
          email: signupData.email.trim(),
        })
      );
      if (resendResponse?.payload?.success) {
        setResendTimer(60);
      }
    } catch {
      // The async thunk displays the request error to the learner.
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyAndCreate = async (event) => {
    event.preventDefault();

    if (!signupData.otp.trim() || signupData.otp.trim().length < 6) {
      toast.error("Please enter the 6-digit verification code");
      return;
    }

    setIsSubmitting(true);
    try {
      const verifyOtpResponse = await dispatch(
        verifySignupOtp({
          country: signupData.country,
          state: isIndiaSelected ? signupData.state : "",
          legalName: isIndiaSelected ? "" : signupData.legalName.trim(),
          address: isIndiaSelected ? "" : signupData.address.trim(),
          fullName: signupData.fullName.trim(),
          email: signupData.email.trim(),
          phone: signupData.phone.trim(),
          password: signupData.password,
          otp: signupData.otp.trim(),
        })
      );
      if (verifyOtpResponse?.payload?.success) {
        if (verifyOtpResponse?.payload?.token) {
          navigate("/");
        } else {
          navigate("/login");
        }
      }
    } catch {
      // The async thunk displays the request error to the learner.
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="flex items-center justify-center min-h-[90vh] px-4 py-10 bg-[#05070b]">
        <div className="w-full max-w-md rounded-2xl bg-[#0d1117] border border-gray-800 p-6 sm:p-8 shadow-2xl text-white">
          <h1 className="text-2xl font-bold tracking-tight">
            Create your account
          </h1>

          {step === 1 ? (
            <form onSubmit={handleContinue} className="mt-5 space-y-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-300" htmlFor="country">
                  Country
                </label>
                <select
                  id="country"
                  name="country"
                  value={signupData.country}
                  onChange={handleUserInput}
                  className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500 transition"
                >
                  {COUNTRIES.map((countryName) => (
                    <option key={countryName} value={countryName}>
                      {countryName}
                    </option>
                  ))}
                </select>
              </div>

              {isIndiaSelected ? (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-300" htmlFor="state">
                    State/UT
                  </label>
                  <select
                    id="state"
                    name="state"
                    value={signupData.state}
                    onChange={handleUserInput}
                    className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500 transition"
                  >
                    <option value="">Select State/UT</option>
                    {INDIAN_STATES_AND_UTS.map((stateName) => (
                      <option key={stateName} value={stateName}>
                        {stateName}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-gray-300" htmlFor="legalName">
                      Full legal name
                    </label>
                    <input
                      required
                      type="text"
                      name="legalName"
                      id="legalName"
                      placeholder="Enter your full legal name"
                      value={signupData.legalName}
                      onChange={handleUserInput}
                      className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-gray-300" htmlFor="address">
                      Complete address
                    </label>
                    <textarea
                      required
                      name="address"
                      id="address"
                      rows={3}
                      placeholder="Enter your complete address"
                      value={signupData.address}
                      onChange={handleUserInput}
                      className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition resize-y"
                    />
                  </div>
                </>
              )}

              {/* Name */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-300" htmlFor="fullName">
                  Name
                </label>
                <input
                  required
                  type="text"
                  name="fullName"
                  id="fullName"
                  placeholder="Enter your full name"
                  value={signupData.fullName}
                  onChange={handleUserInput}
                  className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition"
                />
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-300" htmlFor="email">
                  Email
                </label>
                <input
                  required
                  type="email"
                  name="email"
                  id="email"
                  placeholder="name@gmail.com"
                  value={signupData.email}
                  onChange={handleUserInput}
                  className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition"
                />
              </div>

              {/* Phone (optional) */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-300" htmlFor="phone">
                  Phone <span className="text-gray-500">(optional)</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  placeholder="+91 9876543210"
                  value={signupData.phone}
                  onChange={handleUserInput}
                  className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition"
                />
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-300" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    name="password"
                    id="password"
                    placeholder="Create a password, 8 character minimum."
                    value={signupData.password}
                    onChange={handleUserInput}
                    className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3 py-2 pr-10 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? (
                      <AiOutlineEyeInvisible className="w-4 h-4" />
                    ) : (
                      <AiOutlineEye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition shadow-lg shadow-blue-600/20 cursor-pointer"
              >
                {isSubmitting ? "Sending code..." : "Continue"}
              </button>

              <p className="text-center text-xs text-gray-400 pt-2">
                Already have an account?{" "}
                <Link to="/login" className="text-blue-400 hover:underline font-medium">
                  Log in
                </Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyAndCreate} className="mt-3 space-y-4">
              <p className="text-xs text-gray-400">
                Enter the 6-digit code sent to{" "}
                <span className="text-white font-semibold">{signupData.email}</span>
              </p>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-gray-300" htmlFor="otp">
                  Verification code
                </label>
                <input
                  required
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  name="otp"
                  id="otp"
                  placeholder="000000"
                  value={signupData.otp}
                  onChange={handleUserInput}
                  className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3.5 py-2.5 text-center tracking-[0.4em] text-lg font-mono text-white placeholder-gray-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
                <span className="text-[11px] text-emerald-400">
                  Verification code sent
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition shadow-lg shadow-blue-600/20 cursor-pointer"
              >
                {isSubmitting ? "Verifying..." : "Verify and create account"}
              </button>

              <div className="flex flex-col items-center gap-2 text-xs text-gray-400 pt-1">
                {resendTimer > 0 ? (
                  <span>Resend OTP in {resendTimer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={isSubmitting}
                    className="text-blue-400 hover:underline font-medium"
                  >
                    Resend OTP
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setSignupData((prev) => ({ ...prev, otp: "" }));
                  }}
                  className="text-gray-300 hover:text-white hover:underline"
                >
                  Change signup details
                </button>
              </div>

              <div className="border-t border-gray-800 pt-4 text-center space-y-1.5 text-xs text-gray-400">
                <p>
                  Already have an account?{" "}
                  <Link to="/login" className="text-blue-400 hover:underline font-medium">
                    Log in
                  </Link>
                </p>
                <p>
                  Forgot your password?{" "}
                  <Link to="/forgetpassword" className="text-blue-400 hover:underline font-medium">
                    Reset it via email
                  </Link>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Signup;
