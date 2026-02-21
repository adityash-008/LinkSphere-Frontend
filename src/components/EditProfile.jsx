import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";
import { addUser } from "../utils/userSlice";

const EditProfile = () => {
  const MALE_FALLBACK_IMAGE =
    "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  const FEMALE_FALLBACK_IMAGE =
    "https://cdn-icons-png.flaticon.com/512/3135/3135789.png";
  const DEFAULT_FALLBACK_IMAGE =
    "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((store) => store.user);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    age: "",
    skills: "",
    gender: "",
    about: "",
    photo: "",
  });
  const [localPreview, setLocalPreview] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const previewStorageKey = user?._id
    ? `devtinder_profile_preview_${user._id}`
    : user?.email
      ? `devtinder_profile_preview_${user.email}`
      : "devtinder_profile_preview_guest";

  const onChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) return;
      setLocalPreview(result);
      setForm((prev) => ({ ...prev, photo: result }));
      localStorage.setItem(previewStorageKey, result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    setSaveError("");
    setSaveSuccess("");
    setIsSaving(true);
    try {
      const normalizedGender =
        form.gender === "male"
          ? "Male"
          : form.gender === "female"
            ? "Female"
            : form.gender === "other"
              ? "Others"
              : form.gender;

      const payload = {
        firstName: form.firstName,
        lastName: form.lastName,
        age: form.age === "" ? undefined : Number(form.age),
        gender: normalizedGender,
        about: form.about,
        skills: form.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      };
      if (form.photo) {
        payload.photoURL = form.photo;
      }

      const res = await axios.patch(BASE_URL + "/profile/edit", payload, {
        withCredentials: true,
      });

      const updatedUser = res?.data?.data || res?.data?.user || res?.data;
      if (updatedUser && typeof updatedUser === "object") {
        const mergedUser = {
          ...(user || {}),
          ...updatedUser,
          photoURL:
            updatedUser.photoURL ||
            updatedUser.photoUrl ||
            updatedUser.profileImage ||
            form.photo ||
            user?.photoURL ||
            user?.photoUrl ||
            user?.profileImage ||
            "",
        };
        dispatch(addUser(mergedUser));
      }
      setSaveSuccess("Profile updated successfully.");
    } catch (err) {
      const backendMessage =
        typeof err?.response?.data === "string"
          ? err.response.data
          : err?.response?.data?.message;
      setSaveError(backendMessage || "Failed to update profile.");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    const normalizedGender =
      (user.gender || "").toLowerCase() === "male"
        ? "male"
        : (user.gender || "").toLowerCase() === "female"
          ? "female"
          : (user.gender || "").toLowerCase() === "others" ||
              (user.gender || "").toLowerCase() === "other"
            ? "other"
            : "";
    setForm({
      firstName: user.firstName || "",
      lastName: user.lastName || "",
      age: user.age ?? "",
      skills: Array.isArray(user.skills) ? user.skills.join(", ") : user.skills || "",
      gender: normalizedGender,
      about: user.about || "",
      photo: user.photoURL || user.photoUrl || user.profileImage || "",
    });
  }, [user]);

  useEffect(() => {
    const cachedPreview = localStorage.getItem(previewStorageKey);
    if (cachedPreview) {
      setLocalPreview(cachedPreview);
    }
  }, [previewStorageKey]);

  const hasDbImage = Boolean(form.photo);
  const isMale = (form.gender || "").toLowerCase() === "male";
  const isFemale = (form.gender || "").toLowerCase() === "female";
  const displayImage = localPreview
    ? localPreview
    : hasDbImage
      ? form.photo
      : isMale
        ? MALE_FALLBACK_IMAGE
        : isFemale
          ? FEMALE_FALLBACK_IMAGE
          : DEFAULT_FALLBACK_IMAGE;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 py-10 px-4">
      <div className="max-w-5xl mx-auto grid md:grid-cols-[320px_1fr] gap-8 items-start">
        <div className="w-full max-w-sm mx-auto md:mx-0 flex flex-col gap-4">
          <div className="hover-3d w-full flex justify-center md:justify-start">
            <figure className="w-full max-w-sm h-80 rounded-2xl overflow-hidden border border-emerald-300/30 shadow-2xl shadow-emerald-900/30 bg-slate-200">
              <img
                src={displayImage}
                alt="Profile preview"
                className="w-full h-full object-cover"
              />
            </figure>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </div>

          <label className="btn btn-outline btn-sm border-emerald-400 text-emerald-300 hover:bg-emerald-500 hover:text-slate-900 w-fit self-end">
            Upload Photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </label>
        </div>

        <div className="card bg-slate-950/70 border border-emerald-300/20 shadow-xl w-full">
          <div className="card-body">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="btn btn-ghost btn-sm text-emerald-300"
                onClick={() => navigate(-1)}
                aria-label="Go back"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                </svg>
              </button>
              <h2 className="card-title text-emerald-300">Edit Profile</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
              <div className="w-full">
                <p className="text-slate-200 mb-2">First Name</p>
                <input
                  name="firstName"
                  value={form.firstName}
                  onChange={onChange}
                  placeholder="First Name"
                  className="input input-bordered w-full bg-slate-900 text-slate-100 border-slate-700"
                />
              </div>
              <div className="w-full">
                <p className="text-slate-200 mb-2">Last Name</p>
                <input
                  name="lastName"
                  value={form.lastName}
                  onChange={onChange}
                  placeholder="Last Name"
                  className="input input-bordered w-full bg-slate-900 text-slate-100 border-slate-700"
                />
              </div>
              <div className="w-full">
                <p className="text-slate-200 mb-2">Age</p>
                <input
                  name="age"
                  type="number"
                  value={form.age}
                  onChange={onChange}
                  placeholder="Age"
                  className="input input-bordered w-full bg-slate-900 text-slate-100 border-slate-700"
                />
              </div>
              <div className="w-full">
                <p className="text-slate-200 mb-2">Gender</p>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={onChange}
                  className="select select-bordered w-full bg-slate-900 text-slate-100 border-slate-700"
                >
                  <option value="">Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="w-full mt-4">
              <p className="text-slate-200 mb-2">Skills</p>
              <input
                name="skills"
                value={form.skills}
                onChange={onChange}
                placeholder="Skills (comma separated)"
                className="input input-bordered w-full bg-slate-900 text-slate-100 border-slate-700"
              />
            </div>

            <div className="w-full mt-4">
              <p className="text-slate-200 mb-2">About</p>
              <textarea
                name="about"
                value={form.about}
                onChange={onChange}
                placeholder="About"
                className="textarea textarea-bordered w-full bg-slate-900 text-slate-100 border-slate-700 h-28"
              />
            </div>

            {saveError && <p className="text-red-400 mt-3">{saveError}</p>}
            {saveSuccess && <p className="text-emerald-300 mt-3">{saveSuccess}</p>}

            <button
              className="btn bg-emerald-400 hover:bg-emerald-300 text-slate-900 border-none mt-4"
              onClick={handleSaveProfile}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default EditProfile;
