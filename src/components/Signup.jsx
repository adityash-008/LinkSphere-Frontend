import React, { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { addUser } from "../utils/userSlice";
import { BASE_URL } from "../utils/constants";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ageOptions = Array.from({ length: 63 }, (_, index) => String(index + 18));

const parseSignupError = (err) => {
  const raw =
    typeof err?.response?.data === "string"
      ? err.response.data
      : err?.response?.data?.message || err?.message || "";
  const cleaned = raw.replace(/^error:\s*/i, "").trim();
  const normalized = cleaned.toLowerCase();
  if (
    normalized.includes("e11000") ||
    normalized.includes("duplicate key") ||
    normalized.includes("email_1")
  ) {
    return "email-already exist";
  }
  return cleaned || "Signup failed";
};

const Signup = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSignup = async () => {
    setError("");

    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address");
      return;
    }
    if (!firstName.trim() || !lastName.trim()) {
      setError("Please enter first and last name");
      return;
    }
    if (!age || Number(age) < 18) {
      setError("Please enter a valid age (18+)");
      return;
    }
    if (!gender) {
      setError("Please select a gender");
      return;
    }

    const normalizedGender =
      gender === "male"
        ? "Male"
        : gender === "female"
          ? "Female"
          : gender === "other"
            ? "Others"
            : gender;

    try {
      setLoading(true);
      const res = await axios.post(
        BASE_URL + "/signup",
        {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password,
          age: Number(age),
          gender: normalizedGender,
        },
        { withCredentials: true }
      );
      dispatch(addUser(res.data));
      setShowSuccessToast(true);
      window.setTimeout(() => {
        navigate("/");
      }, 1200);
    } catch (err) {
      setError(parseSignupError(err));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10">
      {showSuccessToast && (
        <div className="toast toast-top toast-end z-[100]">
          <div className="alert border border-emerald-400/40 bg-emerald-500/10 text-emerald-200">
            <span>Account Created</span>
          </div>
        </div>
      )}
      <div className="w-full max-w-xl border border-slate-800 rounded-2xl bg-[#050506] shadow-[0_10px_60px_rgba(0,0,0,0.6)]">
        <div className="p-6 sm:p-8">
          <h2 className="text-3xl font-semibold text-slate-100">Welcome to LinkSphere</h2>
          <p className="text-slate-400 mt-2 text-sm sm:text-base">
            Create your account to continue.
          </p>

          <div className="mt-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">First name</label>
                <input
                  type="text"
                  className="input w-full bg-[#17181d] border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
                  placeholder="Tyler"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Last name</label>
                <input
                  type="text"
                  className="input w-full bg-[#17181d] border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
                  placeholder="Durden"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">Email Address</label>
              <input
                type="email"
                className="input w-full bg-[#17181d] border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
                placeholder="projectmayhem@fc.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">Password</label>
              <input
                type="password"
                className="input w-full bg-[#17181d] border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
                placeholder="********"
                minLength="8"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Age</label>
                <div className="flex">
                  <select
                    className="select h-10 w-32 bg-[#17181d] border border-slate-700 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                  >
                    <option value="">Age</option>
                    {ageOptions.map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Gender</label>
                <div className="flex gap-2">
                  {["male", "female", "other"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`h-8 rounded-lg px-3 text-xs font-medium border transition ${
                        gender === option
                          ? "border-slate-200 bg-slate-200 text-slate-900"
                          : "border-slate-700 bg-[#17181d] text-slate-200 hover:bg-[#1d1f27]"
                      }`}
                      onClick={() => setGender(option)}
                    >
                      {option[0].toUpperCase() + option.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {error && <div className="text-red-400 text-sm mt-4">{error}</div>}

          <button
            className="btn w-full mt-6 bg-[#17181d] border border-slate-700 text-slate-100 hover:bg-[#1d1f27]"
            onClick={handleSignup}
            disabled={loading}
          >
            {loading ? "Signing up..." : "Sign up ->"}
          </button>

          <div className="divider divider-neutral my-6"></div>

          <p className="text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link to="/login" className="text-slate-200 hover:text-white underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
