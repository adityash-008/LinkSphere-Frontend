import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";

const Requests = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("received");
  const [actionLoadingId, setActionLoadingId] = useState("");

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
    const fetchRequests = async () => {
      setLoading(true);
      setError("");
      try {
        const endpoint = activeTab === "sent" ? "/requests/sent" : "/requests/received";
        const res = await axios.get(BASE_URL + endpoint, {
          withCredentials: true,
        });

        const payload = res?.data?.connectionRequests ?? res?.data?.data ?? res?.data ?? [];
        const list = Array.isArray(payload) ? payload : [];
        const normalized = list
          .map((item) => ({
            requestId: item?._id || "",
            user:
              activeTab === "sent"
                ? item?.toUserId || item?.user || item
                : item?.fromUserId || item?.user || item,
          }))
          .filter((entry) => Boolean(entry?.user));

        setRequests(normalized);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }
        setError("Failed to load requests.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [navigate, activeTab]);

  const handleReviewRequest = async (status, requestId) => {
    if (!requestId || actionLoadingId) return;
    setActionLoadingId(requestId);
    setError("");
    try {
      await axios.post(
        BASE_URL + `/request/review/${status}/${requestId}`,
        {},
        { withCredentials: true }
      );
      setRequests((prev) => prev.filter((entry) => entry.requestId !== requestId));
    } catch (err) {
      const backendMessage =
        typeof err?.response?.data === "string"
          ? err.response.data
          : err?.response?.data?.message;
      setError(backendMessage || "Failed to update request.");
      console.error(err);
    } finally {
      setActionLoadingId("");
    }
  };

  const emptyState = useMemo(() => !loading && !error && requests.length === 0, [loading, error, requests.length]);

  let content = null;
  if (loading) {
    content = <div className="max-w-5xl mx-auto px-4 py-10 text-center">Loading requests...</div>;
  } else if (error) {
    content = <div className="max-w-5xl mx-auto px-4 py-10 text-center text-red-500">{error}</div>;
  } else if (emptyState) {
    content = <div className="max-w-5xl mx-auto px-4 py-10 text-center">No {activeTab} requests yet.</div>;
  } else {
    content = (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {requests.map((entry, idx) => {
          const user = entry?.user || {};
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
          const key = entry?.requestId || user?._id || user?.email || `${user?.firstName || "user"}-${idx}`;

          return (
            <div
              key={key}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-2.5 py-2 flex items-center gap-2.5 min-h-[80px]"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-800 flex-shrink-0">
                <img
                  src={avatarSrc}
                  alt="request"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = fallbackPhoto;
                  }}
                />
              </div>
              <div className="min-w-0 flex-1">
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
              {activeTab === "received" && (
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    className="btn btn-xs bg-green-500 hover:bg-green-400 text-black border-none"
                    onClick={() => handleReviewRequest("accepted", entry.requestId)}
                    disabled={!entry.requestId || actionLoadingId === entry.requestId}
                  >
                    {actionLoadingId === entry.requestId ? "..." : "Accept"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs bg-red-500 hover:bg-red-400 text-black border-none"
                    onClick={() => handleReviewRequest("rejected", entry.requestId)}
                    disabled={!entry.requestId || actionLoadingId === entry.requestId}
                  >
                    {actionLoadingId === entry.requestId ? "..." : "Reject"}
                  </button>
                </div>
              )}
              {activeTab === "sent" && (
                <div className="ml-auto">
                  <span className="text-xs font-semibold text-amber-400">Pending</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-4">
      <h1 className="text-xl font-bold mb-3 text-center text-base-content">Requests</h1>
      <div className="flex justify-center mb-4">
        <div className="inline-flex rounded-full border border-primary overflow-hidden">
          <button
            type="button"
            onClick={() => setActiveTab("received")}
            className={`px-4 py-1.5 text-sm font-semibold transition-colors ${
              activeTab === "received"
                ? "bg-primary text-primary-content"
                : "text-primary hover:bg-primary hover:text-primary-content"
            }`}
          >
            Received
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("sent")}
            className={`px-4 py-1.5 text-sm font-semibold border-l border-primary transition-colors ${
              activeTab === "sent"
                ? "bg-primary text-primary-content"
                : "text-primary hover:bg-primary hover:text-primary-content"
            }`}
          >
            Sent
          </button>
        </div>
      </div>
      {content}
    </div>
  );
};

export default Requests;
