import React, { useState } from "react";
import axios from "axios";
import { addUser } from "../utils/userSlice";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    try {
      setLoading(true);
      const res = await axios.post(
        BASE_URL + "/login",
        { email, password },
        { withCredentials: true }
      );
      dispatch(addUser(res.data));
      navigate("/");
    } catch (err) {
      setError("Invalid credentials");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl border border-slate-800 rounded-2xl bg-[#050506] shadow-[0_10px_60px_rgba(0,0,0,0.6)]">
        <div className="p-6 sm:p-8">
          <h2 className="text-3xl font-semibold text-slate-100">Welcome back</h2>
          <p className="text-slate-400 mt-2 text-sm sm:text-base">Login to continue to your account.</p>

          <div className="mt-8 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">Email Address</label>
              <input
                type="email"
                className="input w-full bg-[#17181d] border border-slate-700 text-slate-100 placeholder:text-slate-500"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">Password</label>
              <input
                type="password"
                className="input w-full bg-[#17181d] border border-slate-700 text-slate-100 placeholder:text-slate-500"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="text-red-400 text-sm mt-4">{error}</div>}

          <button
            className="btn w-full mt-6 bg-[#17181d] border border-slate-700 text-slate-100 hover:bg-[#1d1f27]"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login ->"}
          </button>

          <p className="text-center text-sm mt-5 text-slate-400">
            New user?{" "}
            <Link to="/signup" className="text-slate-200 hover:text-white underline">
              Signup
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
