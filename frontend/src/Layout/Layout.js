import React, { useEffect, useRef, useState } from "react";
import { FiChevronDown, FiLogOut, FiMenu, FiSearch, FiUser } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AiFillCloseCircle } from "react-icons/ai";
import Footer from "../Components/Footer";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../Redux/authSlice";
import logo from "../Assets/Images/QuotesPersonalityImage/logo.webp";

const Layout = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [courseSearch, setCourseSearch] = useState("");
  const profileMenuRef = useRef(null);

  const isLoggedIn = useSelector((state) => state?.auth?.isLoggedIn);
  const role = useSelector((state) => state?.auth?.role);
  const userData = useSelector((state) => state?.auth?.data);

  const userDisplayName = userData?.fullName || "Account";
  const userInitial = userDisplayName.charAt(0).toUpperCase();

  const openMobileMenu = () => setIsMobileMenuOpen(true);
  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const routeSearch = new URLSearchParams(location.search).get("search") || "";
  const displayedCourseSearch = location.pathname === "/courses" ? routeSearch : courseSearch;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    setIsMobileMenuOpen(false);
    setIsProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async (event) => {
    event.preventDefault();
    const logoutResponse = await dispatch(logout());
    setIsProfileMenuOpen(false);
    closeMobileMenu();
    if (logoutResponse?.payload?.success) {
      navigate("/");
    }
  };

  const handleCourseSearch = (event) => {
    event.preventDefault();
    const query = courseSearch.trim();
    navigate(query ? `/courses?search=${encodeURIComponent(query)}` : "/courses");
  };

  return (
    <div className="min-h-screen flex flex-col bg-black">
      {/* Top navbar for medium+ screens */}
      <header className="hidden md:flex fixed top-0 left-0 right-0 z-40 h-[68px] ui-topbar text-white px-6 lg:px-8 items-center justify-between backdrop-blur">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-blue-400">
          <img src={logo} alt="FreeEducation logo" className="h-9 w-9 rounded-full bg-white object-cover" />
          FreeEducation
        </Link>

        <form onSubmit={handleCourseSearch} role="search" className="mx-8 flex w-full max-w-md items-center gap-3 rounded-md border border-slate-800 bg-[#111720] px-3 py-2 text-slate-400 focus-within:border-blue-500">
          <FiSearch className="h-4 w-4" />
          <input
            type="search"
            aria-label="Search courses"
            placeholder="Search courses"
            value={displayedCourseSearch}
            onChange={(event) => setCourseSearch(event.target.value)}
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
        </form>

        <nav className="flex items-center gap-3 text-sm font-medium">
          {isLoggedIn && role === "ADMIN" && (
            <Link
              to="/admin/dashboard"
              className="hover:text-blue-300 transition-colors"
            >
              Admin Dashboard
            </Link>
          )}

          {!isLoggedIn && (
            <>
              <Link
                to="/login"
                className="ui-secondary-button"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="ui-primary-button"
              >
                Join now
              </Link>
            </>
          )}

          {isLoggedIn && (
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                  {userInitial}
                </span>
                <span className="text-sm font-medium text-gray-200 max-w-[120px] truncate">
                  {userDisplayName}
                </span>
                <FiChevronDown className="w-4 h-4 text-gray-400" />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#0d1117] border border-gray-800 shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-800">
                    <p className="text-sm font-semibold text-white truncate">
                      {userDisplayName}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {userData?.email}
                    </p>
                  </div>

                  <Link
                    to="/user/profile"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-200 hover:bg-zinc-800/70 transition-colors"
                  >
                    <FiUser className="w-4 h-4 text-gray-400" />
                    <span>My Profile</span>
                  </Link>

                  <div className="my-1 border-t border-gray-800" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer text-left"
                  >
                    <FiLogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>
      </header>

      {/* Mobile navbar + slide-in menu */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 ui-topbar text-white px-4 py-3 flex items-center justify-between backdrop-blur">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-blue-400" onClick={closeMobileMenu}>
          <img src={logo} alt="FreeEducation logo" className="h-8 w-8 rounded-full bg-white object-cover" />
          FreeEducation
        </Link>
        <div className="flex items-center gap-3">
          <button onClick={openMobileMenu} aria-label="Open menu">
            <FiMenu size={28} className="text-white" />
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Sidebar */}
          <div className="w-64 max-w-[80%] h-full bg-zinc-900 text-white p-4 relative flex flex-col">
            <button
              className="absolute right-2 top-2"
              onClick={closeMobileMenu}
              aria-label="Close menu"
            >
              <AiFillCloseCircle size={24} />
            </button>

            <nav className="mt-8 space-y-2 text-base">
              <Link
                to="/"
                onClick={closeMobileMenu}
                className="block py-2 border-b border-zinc-800"
              >
                Home
              </Link>
              <Link
                to="/courses"
                onClick={closeMobileMenu}
                className="block py-2 border-b border-zinc-800"
              >
                All Courses
              </Link>
              <Link
                to="/contact"
                onClick={closeMobileMenu}
                className="block py-2 border-b border-zinc-800"
              >
                Contact Us
              </Link>
              <Link
                to="/about"
                onClick={closeMobileMenu}
                className="block py-2 border-b border-zinc-800"
              >
                About Us
              </Link>
              {isLoggedIn && role === "ADMIN" && (
                <Link
                  to="/admin/dashboard"
                  onClick={closeMobileMenu}
                  className="block py-2 border-b border-zinc-800"
                >
                  Admin Dashboard
                </Link>
              )}
            </nav>

            {/* Bottom actions */}
            <div className="mt-auto pt-6 space-y-3">
              {!isLoggedIn && (
                <>
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="block w-full text-center px-4 py-2 rounded-md bg-blue-600 text-black font-semibold"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={closeMobileMenu}
                    className="block w-full text-center px-4 py-2 rounded-md border border-blue-500 font-semibold"
                  >
                    Join now
                  </Link>
                </>
              )}

              {isLoggedIn && (
                <>
                  <Link
                    to="/user/profile"
                    onClick={closeMobileMenu}
                    className="block w-full text-center px-4 py-2 rounded-md bg-blue-600 text-black font-semibold"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-center px-4 py-2 rounded-md border border-red-500 text-red-400 font-semibold"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Clickable backdrop */}
          <button
            className="flex-1 h-full bg-black/60"
            onClick={closeMobileMenu}
            aria-label="Close menu backdrop"
          />
        </div>
      )}

      {/* Main content with top padding so it doesn't hide under navbar */}
      <main className="flex-1 bg-[#080b12] pt-16 md:pt-[68px]">{children}</main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;
