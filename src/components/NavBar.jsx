import axios from "axios";
import React, { useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";
import { removeUser } from "../utils/userSlice";

const NavBar = ({ theme = "dark", onToggleTheme }) => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const dropdownRef = useRef(null);

  const handleLogOut = async (e) => {
    e.preventDefault();
    try {
      await axios.post(BASE_URL + "/logout", {}, { withCredentials: true });
      if (dropdownRef.current) {
        dropdownRef.current.blur();
      }
      dispatch(removeUser());
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  const defaultProfileImg = "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp";
  const previewStorageKey = user?._id
    ? `linksphere_profile_preview_${user._id}`
    : user?.email
      ? `linksphere_profile_preview_${user.email}`
      : "linksphere_profile_preview_guest";
  const legacyPreviewStorageKey = user?._id
    ? `devtinder_profile_preview_${user._id}`
    : user?.email
      ? `devtinder_profile_preview_${user.email}`
      : "devtinder_profile_preview_guest";
  const cachedPreview = useMemo(() => {
    return (
      localStorage.getItem(previewStorageKey) ||
      localStorage.getItem(legacyPreviewStorageKey) ||
      ""
    );
  }, [previewStorageKey, legacyPreviewStorageKey]);

  const dbAvatar = user?.photoURL || user?.photoUrl || user?.profileImage || "";
  const isPlaceholderAvatar = !dbAvatar || dbAvatar.includes("creditcard.webp");
  const avatarSrc = isPlaceholderAvatar ? (cachedPreview || defaultProfileImg) : dbAvatar;
  const isDark = theme === "dark";

  const linkClass = (path) =>
    `rounded-full px-4 py-2 text-sm font-medium transition ${
      location.pathname === path
        ? isDark
          ? "bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-[0_6px_18px_rgba(56,189,248,0.35)]"
          : "bg-[#1d4ed8] text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)]"
        : isDark
          ? "text-slate-300 hover:bg-slate-800 hover:text-white"
          : "text-slate-700 hover:bg-[#dbeafe] hover:text-slate-900"
    }`;

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
        isDark ? "border-slate-800/80 bg-black/40" : "border-sky-200/80 bg-white/80 shadow-[0_2px_20px_rgba(59,130,246,0.08)]"
      }`}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-3"
        >
          <img
            src="/linksphere-sphere-transparent.png"
            alt="LinkSphere sphere logo"
            className="h-11 w-11 object-contain [filter:hue-rotate(22deg)_saturate(0.88)_brightness(1.02)] drop-shadow-[0_0_18px_rgba(37,99,235,0.28)] transition duration-300 group-hover:scale-105 sm:h-12 sm:w-12"
          />
          <div className="hidden sm:flex sm:flex-col">
            <div className="text-[1.85rem] font-semibold leading-none tracking-[-0.06em]">
              <span className={isDark ? "text-slate-50" : "text-slate-900"}>Link</span>
              <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                Sphere
              </span>
            </div>
            <div className={`mt-1 h-px w-full ${isDark ? "bg-gradient-to-r from-cyan-400/45 via-blue-400/20 to-transparent" : "bg-gradient-to-r from-sky-500/35 via-blue-500/15 to-transparent"}`} />
          </div>
        </Link>

        {user && (
          <nav
            className={`hidden items-center gap-2 rounded-full border p-1 sm:flex ${
              isDark ? "border-slate-700 bg-slate-900/70" : "border-sky-200 bg-white/95 shadow-sm"
            }`}
          >
            <Link to="/" className={linkClass("/")}>Feed</Link>
            <Link to="/connections" className={linkClass("/connections")}>Connections</Link>
            <Link to="/requests" className={linkClass("/requests")}>Requests</Link>
          </nav>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
            className={`btn btn-sm btn-circle ${
              isDark
                ? "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
                : "border-sky-200 bg-white text-sky-700 hover:bg-sky-50"
            }`}
          >
            {isDark ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="4.5" />
                <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5"
              >
                <path d="M21 14.3A8.8 8.8 0 1 1 9.7 3a.8.8 0 0 1 1 .9 7.1 7.1 0 0 0 9.4 9.4.8.8 0 0 1 .9 1Z" />
              </svg>
            )}
          </button>

          {!user && (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className={`btn btn-sm ${
                  location.pathname === "/login"
                    ? "border-blue-600 bg-blue-600 text-white hover:bg-blue-700"
                    : isDark
                      ? "border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800"
                      : "border-sky-200 bg-white text-slate-800 hover:bg-sky-50"
                }`}
              >
                Login
              </Link>
              <Link
                to="/signup"
                className={`btn btn-sm ${
                  location.pathname === "/signup"
                    ? "border-blue-600 bg-blue-600 text-white hover:bg-blue-700"
                    : isDark
                      ? "border-slate-200 bg-slate-100 text-slate-900 hover:bg-white"
                      : "border-blue-600 bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                Signup
              </Link>
            </div>
          )}

          {user && (
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className={`flex cursor-pointer items-center gap-2 rounded-full border px-2 py-1 ${
                  isDark ? "border-slate-700 bg-slate-900/70" : "border-sky-200 bg-white/95 shadow-sm"
                }`}
              >
                <div className={`hidden text-sm sm:block ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                  {user.firstName}
                </div>
                <div className="h-9 w-9 overflow-hidden rounded-full">
                  <img alt="User profile" src={avatarSrc} className="h-full w-full object-cover" />
                </div>
              </div>
              <ul
                tabIndex={0}
                className={`menu dropdown-content z-50 mt-2 w-48 rounded-xl border p-2 shadow-xl ${
                  isDark
                    ? "border-slate-700 bg-slate-950 text-slate-200"
                    : "border-sky-200 bg-white/95 text-slate-800"
                }`}
              >
                <li>
                  <Link to="/profile/edit">Profile</Link>
                </li>
                <li>
                  <button ref={dropdownRef} onClick={handleLogOut}>Logout</button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {user && (
        <div className="px-4 pb-3 sm:hidden">
          <nav
            className={`flex items-center gap-2 overflow-x-auto rounded-full border p-1 ${
              isDark ? "border-slate-700 bg-slate-900/70" : "border-sky-200 bg-white/95 shadow-sm"
            }`}
          >
            <Link to="/" className={linkClass("/")}>Feed</Link>
            <Link to="/connections" className={linkClass("/connections")}>Connections</Link>
            <Link to="/requests" className={linkClass("/requests")}>Requests</Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default NavBar;
