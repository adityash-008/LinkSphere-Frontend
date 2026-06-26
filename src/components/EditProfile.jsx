import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";
import { addUser } from "../utils/userSlice";

const ageOptions = Array.from({ length: 63 }, (_, index) => String(index + 18));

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
    ? `linksphere_profile_preview_${user._id}`
    : user?.email
      ? `linksphere_profile_preview_${user.email}`
      : "linksphere_profile_preview_guest";
  const legacyPreviewStorageKey = user?._id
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
    const cachedPreview =
      localStorage.getItem(previewStorageKey) ||
      localStorage.getItem(legacyPreviewStorageKey);
    if (cachedPreview) {
      setLocalPreview(cachedPreview);
    }
  }, [previewStorageKey, legacyPreviewStorageKey]);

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
  const fieldClass =
    "h-12 w-full rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 text-base text-slate-100 shadow-inner shadow-black/20 transition placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none focus:ring-4 focus:ring-sky-400/15";
  const ageSelectClass =
    "h-10 w-32 rounded-xl border border-slate-700/80 bg-slate-900/60 px-3 text-sm text-slate-100 shadow-inner shadow-black/20 transition focus:border-sky-400/70 focus:outline-none focus:ring-4 focus:ring-sky-400/15";
  const textAreaClass =
    "w-full rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-3 text-base text-slate-100 shadow-inner shadow-black/20 transition placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none focus:ring-4 focus:ring-sky-400/15 h-32 resize-none";

  return (
    <div className="min-h-[70vh] px-4 py-4">
      <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-[320px_1fr]">
        <div className="w-full max-w-sm mx-auto lg:mx-0 flex flex-col gap-4">
          <div className="w-full flex justify-center lg:justify-start">
            <figure className="w-full max-w-sm h-80 rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
              <img
                src={displayImage}
                alt="Profile preview"
                className="w-full h-full object-cover"
              />
            </figure>
          </div>

          <label className="btn btn-sm border-slate-700 bg-[#17181d] text-slate-100 hover:bg-[#1d1f27] w-fit self-end">
            Upload Photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </label>
        </div>

        <div className="w-full rounded-2xl border border-slate-800 bg-[#050506] shadow-[0_10px_60px_rgba(0,0,0,0.6)]">
          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-5">
              <button
                type="button"
                className="btn btn-ghost btn-sm text-slate-300 hover:bg-slate-800"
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
              <div>
                <h2 className="text-3xl font-semibold text-slate-100">Edit profile</h2>
                <p className="text-sm text-slate-400">Update your personal details and profile info.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="w-full">
                <p className="text-slate-200 mb-2 text-sm font-medium">First Name</p>
                <input
                  name="firstName"
                  value={form.firstName}
                  onChange={onChange}
                  placeholder="First Name"
                  className={fieldClass}
                />
              </div>
              <div className="w-full">
                <p className="text-slate-200 mb-2 text-sm font-medium">Last Name</p>
                <input
                  name="lastName"
                  value={form.lastName}
                  onChange={onChange}
                  placeholder="Last Name"
                  className={fieldClass}
                />
              </div>
              <div className="w-full">
                <p className="text-slate-200 mb-2 text-sm font-medium">Age</p>
                <div className="flex">
                  <select
                    name="age"
                    className={ageSelectClass}
                    value={form.age}
                    onChange={onChange}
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
              <div className="w-full">
                <p className="text-slate-200 mb-2 text-sm font-medium">Gender</p>
                <div className="flex gap-2">
                  {["male", "female", "other"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={`h-10 rounded-xl px-4 text-sm font-semibold border transition ${
                        form.gender === option
                          ? "border-slate-200 bg-slate-200 text-slate-900 shadow-sm"
                          : "border-slate-700/80 bg-slate-900/60 text-slate-200 hover:bg-slate-800/80"
                      }`}
                      onClick={() => setForm((prev) => ({ ...prev, gender: option }))}
                    >
                      {option[0].toUpperCase() + option.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="w-full mt-4">
              <p className="text-slate-200 mb-2 text-sm font-medium">Skills</p>
              <input
                name="skills"
                value={form.skills}
                onChange={onChange}
                placeholder="Skills (comma separated)"
                className={fieldClass}
              />
            </div>

            <div className="w-full mt-4">
              <p className="text-slate-200 mb-2 text-sm font-medium">About</p>
              <textarea
                name="about"
                value={form.about}
                onChange={onChange}
                placeholder="About"
                className={textAreaClass}
              />
            </div>

            {saveError && <p className="text-red-400 mt-3">{saveError}</p>}
            {saveSuccess && <p className="text-emerald-300 mt-3">{saveSuccess}</p>}

            <button
              className="btn w-full mt-5 bg-[#17181d] border border-slate-700 text-slate-100 hover:bg-[#1d1f27]"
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
