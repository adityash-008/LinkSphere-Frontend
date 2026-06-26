import React from "react";

const Footer = ({ theme = "dark" }) => {
  const isDark = theme === "dark";
  return (
    <footer
      className={`border-t backdrop-blur ${
        isDark ? "border-slate-800/80 bg-black/30" : "border-sky-200/80 bg-white/65"
      }`}
    >
      <div
        className={`mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row sm:px-6 lg:px-8 ${
          isDark ? "text-slate-400" : "text-slate-700"
        }`}
      >
        <p className="text-sm">Copyright {new Date().getFullYear()} LinkSphere. All rights reserved.</p>
        <p className={`text-xs uppercase tracking-wide ${isDark ? "text-slate-500" : "text-slate-600"}`}>
          Build meaningful connections
        </p>
      </div>
    </footer>
  );
};

export default Footer;
