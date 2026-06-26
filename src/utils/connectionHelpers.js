import { BASE_URL } from "./constants";

export const normalizeConnectionsPayload = (payload, loggedInUserId) => {
  const list = Array.isArray(payload) ? payload : [];

  return list
    .map((item) => {
      if (item?.firstName) return item;

      const fromUser = item?.fromUserId;
      const toUser = item?.toUserId;

      if (fromUser && toUser && loggedInUserId) {
        return fromUser?._id === loggedInUserId ? toUser : fromUser;
      }

      return toUser || fromUser || item?.user || item?.connection || null;
    })
    .filter(Boolean);
};

export const resolveImageSrc = (value) => {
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

export const getConnectionIdentifier = (user) => user?._id || user?.email || "";

export const getConnectionDisplayName = (user) =>
  `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Unknown user";

export const getFallbackPhoto = (user) => {
  const normalizedGender = (user?.gender || "").toLowerCase();

  if (normalizedGender === "male") {
    return "https://cdn-icons-png.flaticon.com/512/3135/3135715.png";
  }

  if (normalizedGender === "female") {
    return "https://cdn-icons-png.flaticon.com/512/3135/3135789.png";
  }

  return "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp";
};

export const getAvatarSrc = (user) => {
  const dbPhoto =
    user?.photoURL ||
    user?.photoUrl ||
    user?.profileImage ||
    user?.photo ||
    user?.avatar ||
    user?.profilePic ||
    "";

  const fallbackPhoto = getFallbackPhoto(user);

  return !dbPhoto || dbPhoto.includes("creditcard.webp")
    ? fallbackPhoto
    : resolveImageSrc(dbPhoto);
};
