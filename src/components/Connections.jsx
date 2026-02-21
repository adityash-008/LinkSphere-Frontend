import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { BASE_URL } from "../utils/constants";

const Connections = () => {
  const navigate = useNavigate();
  const loggedInUser = useSelector((store) => store.user);
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  useEffect(() => {
    const fetchConnections = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await axios.get(BASE_URL + "/connections", {
          withCredentials: true,
        });

        const payload = res?.data?.data ?? res?.data?.connections ?? res?.data ?? [];
        const list = Array.isArray(payload) ? payload : [];

        const normalized = list
          .map((item) => {
            if (item?.firstName) return item;
            const fromUser = item?.fromUserId;
            const toUser = item?.toUserId;
            if (fromUser && toUser && loggedInUser?._id) {
              return fromUser?._id === loggedInUser._id ? toUser : fromUser;
            }
            return toUser || fromUser || item?.user || item?.connection || null;
          })
          .filter(Boolean);

        setConnections(normalized);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }
        setError("Failed to load connections.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchConnections();
  }, [navigate, loggedInUser?._id]);

  const emptyState = useMemo(() => !loading && !error && connections.length === 0, [loading, error, connections.length]);

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-10 text-center">Loading connections...</div>;
  }

  if (error) {
    return <div className="max-w-5xl mx-auto px-4 py-10 text-center text-red-500">{error}</div>;
  }

  if (emptyState) {
    return <div className="max-w-5xl mx-auto px-4 py-10 text-center">No connections yet.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-4">
      <h1 className="text-xl font-bold mb-3 text-center text-base-content">Connections</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {connections.map((user, idx) => {
          const normalizedGender = (user?.gender || "").toLowerCase();
          const fallbackPhoto =
            normalizedGender === "male"
              ? "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
              : normalizedGender === "female"
                ? "https://cdn-icons-png.flaticon.com/512/3135/3135789.png"
                : "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp";
          const dbPhoto =
            user?.photoURL ||
            user?.photoUrl ||
            user?.profileImage ||
            user?.photo ||
            user?.avatar ||
            user?.profilePic ||
            "";
          const avatarSrc =
            !dbPhoto || dbPhoto.includes("creditcard.webp")
              ? fallbackPhoto
              : resolveImageSrc(dbPhoto);
          const key = user?._id || user?.email || `${user?.firstName || "user"}-${idx}`;

          return (
            <div
              key={key}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-2 flex items-center gap-2.5 min-h-[80px]"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-800 flex-shrink-0">
                <img
                  src={avatarSrc}
                  alt="connection"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = fallbackPhoto;
                  }}
                />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold leading-tight">
                  {(user?.firstName || "") + " " + (user?.lastName || "")}
                </h2>
                {user?.age && user?.gender && (
                  <p className="text-xs text-slate-300 mt-1">{user.age + ", " + user.gender}</p>
                )}
                <p className="text-xs text-slate-400 mt-1 truncate">
                  {user?.about || "This is a default about of the user!"}
                </p>
              </div>
              <button
                type="button"
                className="ml-auto w-8 h-8 rounded-full border border-slate-700 bg-slate-900/60 text-slate-300 flex items-center justify-center hover:bg-slate-800"
                aria-label="Chat (coming soon)"
                title="Chat (coming soon)"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5"
                >
                  <path
                    d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.6 3.3c-.6.43-1.4 0-1.4-.74V5.5Zm4 2a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2H8Zm0 3.5a1 1 0 1 0 0 2h5a1 1 0 1 0 0-2H8Z"
                  />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Connections;
