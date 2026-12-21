import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import Layout from "../Layout/Layout";
import { login, sendLoginOtp, verifyLoginOtp } from "../Redux/authSlice";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // "otp" (Email OTP - default) or "password"
  const [authMode, setAuthMode] = useState("otp");
  const [otpStep, setOtpStep] = useState(1); // 1 = enter email, 2 = enter 6-digit OTP
  const [resendTimer, setResendTimer] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    otp: "",
  });

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleUserInput = (event) => {
    const { name, value } = event.target;
    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSendOtp = async (event) => {
    event.preventDefault();
    if (!loginData.email.trim()) {
      toast.error("Please enter your email address");
      return;
    }

    setIsSubmitting(true);
    try {
      const sendOtpResponse = await dispatch(
        sendLoginOtp({ email: loginData.email.trim() })
      );
      if (sendOtpResponse?.payload?.success) {
        setOtpStep(2);
        setResendTimer(60);
      }
    } catch {
      // The async thunk displays the request error to the learner.
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    if (!loginData.otp.trim() || loginData.otp.trim().length < 6) {
      toast.error("Please enter the 6-digit verification code");
      return;
    }

    setIsSubmitting(true);
    try {
      const verifyOtpResponse = await dispatch(
        verifyLoginOtp({
          email: loginData.email.trim(),
          otp: loginData.otp.trim(),
        })
      );
      if (verifyOtpResponse?.payload?.success) {
        navigate("/");
      }
    } catch {
      // The async thunk displays the request error to the learner.
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordLogin = async (event) => {
    event.preventDefault();
    if (!loginData.email || !loginData.password) {
      toast.error("Please fill all the fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const loginResponse = await dispatch(
        login({ email: loginData.email.trim(), password: loginData.password })
      );
      if (loginResponse?.payload?.success) {
        navigate("/");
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
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome to <span className="text-blue-500">Paid course</span>
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              Log in to access paid content!
            </p>
          </div>

          {/* Auth Mode Tabs (Password | Email OTP) */}
          <div className="grid grid-cols-2 gap-1 p-1 mb-6 rounded-xl bg-[#161b22] border border-gray-800">
            <button
              type="button"
              onClick={() => {
                setAuthMode("password");
                setOtpStep(1);
              }}
              className={`py-2 text-sm font-medium rounded-lg transition-all ${
                authMode === "password"
                  ? "bg-[#21262d] text-white shadow-sm border border-gray-700"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              Password
            </button>
            <button
              type="button"
              onClick={() => setAuthMode("otp")}
              className={`py-2 text-sm font-medium rounded-lg transition-all ${
                authMode === "otp"
                  ? "bg-[#21262d] text-white shadow-sm border border-gray-700"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              Email OTP
            </button>
          </div>

          {/* Email OTP Flow */}
          {authMode === "otp" && (
            <>
              {otpStep === 1 ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="otp-email"
                      className="text-sm font-medium text-gray-300"
                    >
                      Email
                    </label>
                    <input
                      id="otp-email"
                      name="email"
                      type="email"
                      required
                      placeholder="name@gmail.com"
                      value={loginData.email}
                      onChange={handleUserInput}
                      className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition shadow-lg shadow-blue-600/20 cursor-pointer"
                  >
                    {isSubmitting ? "Sending code..." : "Send login code"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <p className="text-xs text-gray-400">
                    Enter the 6-digit code sent to{" "}
                    <span className="text-white font-medium">
                      {loginData.email}
                    </span>
                  </p>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="login-otp"
                      className="text-sm font-medium text-gray-300"
                    >
                      Verification code
                    </label>
                    <input
                      id="login-otp"
                      name="otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="000000"
                      value={loginData.otp}
                      onChange={handleUserInput}
                      className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3.5 py-2.5 text-center tracking-[0.4em] text-lg font-mono text-white placeholder-gray-600 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition shadow-lg shadow-blue-600/20 cursor-pointer"
                  >
                    {isSubmitting ? "Verifying..." : "Verify & Log in"}
                  </button>

                  <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
                    {resendTimer > 0 ? (
                      <span>Resend OTP in {resendTimer}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="text-blue-400 hover:underline font-medium"
                      >
                        Resend OTP
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setOtpStep(1);
                        setLoginData((prev) => ({ ...prev, otp: "" }));
                      }}
                      className="text-gray-300 hover:text-white hover:underline"
                    >
                      Change email
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {/* Password Flow */}
          {authMode === "password" && (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="pwd-email"
                  className="text-sm font-medium text-gray-300"
                >
                  Email
                </label>
                <input
                  id="pwd-email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@gmail.com"
                  value={loginData.email}
                  onChange={handleUserInput}
                  className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3.5 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="text-sm font-medium text-gray-300"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgetpassword"
                    className="text-xs text-blue-400 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={handleUserInput}
                    className="w-full rounded-lg bg-[#090d13] border border-gray-700 px-3.5 py-2.5 pr-10 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? (
                      <AiOutlineEyeInvisible className="w-5 h-5" />
                    ) : (
                      <AiOutlineEye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition shadow-lg shadow-blue-600/20 cursor-pointer"
              >
                {isSubmitting ? "Logging in..." : "Log in"}
              </button>
            </form>
          )}

          {/* Footer */}
          <p className="text-center text-sm text-gray-400 mt-6">
            No account?{" "}
            <Link
              to="/signup"
              className="text-blue-400 hover:text-blue-300 font-medium hover:underline"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default Login;
