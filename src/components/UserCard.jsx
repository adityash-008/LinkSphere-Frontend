import React from "react";
import { BASE_URL } from "../utils/constants";

const UserCard = ({ user, onIgnore, onSendRequest, requestLoading = false }) => {
  if (!user) return null;

  const { firstName, lastName, age, gender, about } = user;
  const MALE_FALLBACK_IMAGE =
    "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  const FEMALE_FALLBACK_IMAGE =
    "https://cdn-icons-png.flaticon.com/512/3135/3135789.png";
  const defaultProfileImg =
    "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp";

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
    <div className="card bg-base-300 w-[22rem] shadow-sm">
      <figure>
        <img
          src={avatarSrc}
          alt="photo"
          className="w-full h-60 object-cover"
          onError={(e) => {
            e.currentTarget.src = genderFallback;
          }}
        />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{firstName + " " + lastName}</h2>
        {age && gender && <p>{age + ", " + gender}</p>}

        <p>{about}</p>
        <div className="card-actions justify-center my-5">
          <button
            className="btn btn-primary"
            onClick={onIgnore}
            disabled={requestLoading}
          >
            {requestLoading ? "Please wait..." : "Ignore"}
          </button>
          <button
            className="btn btn-secondary"
            onClick={onSendRequest}
            disabled={requestLoading}
          >
            {requestLoading ? "Please wait..." : "Send Request"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserCard;
