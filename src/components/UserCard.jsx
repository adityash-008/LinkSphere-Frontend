import React from "react";
import { BASE_URL } from "../utils/constants";

const UserCard = ({ user, onIgnore, onSendRequest, requestLoading = false }) => {
  if (!user) return null;

  const { firstName, lastName, age, gender, about } = user;
  const MALE_FALLBACK_IMAGE = "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  const FEMALE_FALLBACK_IMAGE = "https://cdn-icons-png.flaticon.com/512/3135/3135789.png";
  const defaultProfileImg = "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp";

  const dbPhoto = user?.photoURL || user?.photoUrl || user?.profileImage || "";
  const isPlaceholderAvatar = !dbPhoto || dbPhoto.includes("creditcard.webp");

  const resolveImageSrc = (value) => {
    if (!value) return "";
    const trimmed = value.trim();
    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("data:") ||
      trimmed.startsWith("blob:")
    ) {
      return trimmed;
    }
    if (trimmed.startsWith("//")) {
      return `https:${trimmed}`;
    }
    const looksLikeDomain = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}([/:?#].*)?$/.test(trimmed);
    if (looksLikeDomain) {
      return `https://${trimmed}`;
    }
    const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
    return `${BASE_URL}${normalizedPath}`;
  };

  const normalizedGender = (gender || "").toLowerCase();
  const genderFallback =
    normalizedGender === "male"
      ? MALE_FALLBACK_IMAGE
      : normalizedGender === "female"
        ? FEMALE_FALLBACK_IMAGE
        : defaultProfileImg;
  const avatarSrc = isPlaceholderAvatar ? genderFallback : resolveImageSrc(dbPhoto);

  return (
    <article className="w-full max-w-[22rem] overflow-hidden rounded-[28px] border border-slate-800 bg-black/40 shadow-[0_14px_34px_rgba(0,0,0,0.45)]">
      <figure className="relative">
        <img
          src={avatarSrc}
          alt="photo"
          className="h-56 w-full object-cover"
          onError={(e) => {
            e.currentTarget.src = genderFallback;
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 to-transparent" />
        <div className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/45 px-3 py-1 text-xs font-medium text-white backdrop-blur">
          Match profile
        </div>
      </figure>
      <div className="p-4">
        <h2 className="text-xl font-semibold text-slate-100">{`${firstName || ""} ${lastName || ""}`.trim()}</h2>
        {age && gender && <p className="mt-1 text-xs text-slate-300">{age}, {gender}</p>}

        <p className="mt-2 max-h-10 overflow-hidden text-sm leading-5 text-slate-400">
          {about || "No bio added yet."}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            className="btn action-ignore h-10 min-h-0 rounded-xl border-red-500/40 bg-red-500/10 text-red-200 hover:bg-red-500/20"
            onClick={onIgnore}
            disabled={requestLoading}
          >
            {requestLoading ? "Please wait..." : "Ignore"}
          </button>
          <button
            className="btn action-interest h-10 min-h-0 rounded-xl border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
            onClick={onSendRequest}
            disabled={requestLoading}
          >
            {requestLoading ? "Please wait..." : "Interested"}
          </button>
        </div>
      </div>
    </article>
  );
};

export default UserCard;
