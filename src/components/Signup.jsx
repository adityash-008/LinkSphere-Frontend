import React, { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { addUser } from "../utils/userSlice";
import { BASE_URL } from "../utils/constants";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Signup = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
      navigate("/");
    } catch (err) {
      setError(err?.response?.data || "Signup failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-10 bg-black">
      <div className="w-full max-w-xl border border-slate-800 rounded-2xl bg-[#050506] shadow-[0_10px_60px_rgba(0,0,0,0.6)]">
        <div className="p-6 sm:p-8">
          <h2 className="text-3xl font-semibold text-slate-100">Welcome to DevTinder</h2>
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
                <input
                  type="number"
                  className="input w-full bg-[#17181d] border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
                  placeholder="18"
                  min="18"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Gender</label>
                <select
                  className="select w-full bg-[#17181d] border border-slate-700 text-slate-100 focus:border-slate-500 focus:outline-none"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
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
