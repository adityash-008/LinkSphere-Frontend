import axios from "axios";
import Footer from "./Footer";
import NavBar from "./NavBar";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";
import { addUser, removeUser } from "../utils/userSlice";
import { useDispatch } from "react-redux";
import { useCallback, useEffect, useState } from "react";

const THEME_STORAGE_KEY = "linksphere_theme";
const LEGACY_THEME_STORAGE_KEY = "devtinder_theme";

const getInitialTheme = () => {
  const storedTheme =
    localStorage.getItem(THEME_STORAGE_KEY) ||
    localStorage.getItem(LEGACY_THEME_STORAGE_KEY);

  return (
    storedTheme ||
    (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
  );
};

const Body = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState(getInitialTheme);

  const fetchUser = useCallback(async () => {
    try {
      const res = await axios.get(BASE_URL + "/profile/view", {
        withCredentials: true,
      });
      dispatch(addUser(res.data));
    } catch (err) {
      if (err.response?.status === 401) {
        dispatch(removeUser());
        if (location.pathname !== "/login" && location.pathname !== "/signup") {
          navigate('/login');
        }
      }
      console.error(err)
    }
  }, [dispatch, location.pathname, navigate]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const handleThemeToggle = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const appShellClass =
    theme === "dark"
      ? "min-h-screen flex flex-col bg-gradient-to-br from-black via-slate-950 to-slate-900 text-slate-100"
      : "min-h-screen flex flex-col bg-gradient-to-br from-[#f8fbff] via-[#edf4ff] to-[#e9eef8] text-slate-900";

  return (
    <div className={appShellClass}>
      <NavBar theme={theme} onToggleTheme={handleThemeToggle} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Outlet />
      </main>
      <Footer theme={theme} />
    </div>
  );
};

export default Body;
