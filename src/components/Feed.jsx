import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BASE_URL } from "../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { addFeed } from "../utils/feedSlice";
import UserCard from "./UserCard";
import { useNavigate } from "react-router-dom";

const Feed = () => {
  const feed = useSelector((store) => store.feed);
  const loggedInUser = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [chatNotificationCount, setChatNotificationCount] = useState(0);
  const [chatShortcutTarget, setChatShortcutTarget] = useState("");

  const visibleFeed = useMemo(() => {
    if (!Array.isArray(feed)) return [];
    const selfId = loggedInUser?._id || loggedInUser?.id;
    const selfEmail = (loggedInUser?.email || "").toLowerCase();
    return feed.filter((user) => {
      if (!user) return false;
      const userId = user?._id || user?.id;
      const userEmail = (user?.email || "").toLowerCase();
      if (selfId && userId) return userId !== selfId;
      if (selfEmail && userEmail) return userEmail !== selfEmail;
      return true;
    });
  }, [feed, loggedInUser?._id, loggedInUser?.id, loggedInUser?.email]);

  const getFeed = useCallback(async () => {
    if (Array.isArray(feed) && feed.length > 0) return;
    setLoading(true);
    try {
      const res = await axios.get(BASE_URL + "/feed", { withCredentials: true });
      const users = Array.isArray(res?.data) ? res.data : [];
      const selfId = loggedInUser?._id || loggedInUser?.id;
      const selfEmail = (loggedInUser?.email || "").toLowerCase();
      const filteredUsers = users.filter((user) => {
        const userId = user?._id || user?.id;
        const userEmail = (user?.email || "").toLowerCase();
        if (selfId && userId) return userId !== selfId;
        if (selfEmail && userEmail) return userEmail !== selfEmail;
        return true;
      });
      dispatch(addFeed(filteredUsers));
    } catch (err) {
      console.error(err);
      dispatch(addFeed([]));
    } finally {
      setLoading(false);
    }
  }, [dispatch, feed, loggedInUser?._id, loggedInUser?.id, loggedInUser?.email]);

  useEffect(() => {
    getFeed();
  }, [getFeed]);

  useEffect(() => {
    const fetchChatSummary = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/chat/summary`, {
          withCredentials: true,
        });

        const summaries = Array.isArray(res?.data?.summaries) ? res.data.summaries : [];
        const unreadCount = summaries.reduce((total, summary) => {
          return total + (summary?.unreadCount || 0);
        }, 0);
        const preferredChat = summaries.find((summary) => (summary?.unreadCount || 0) > 0) || summaries[0];
        const targetUserId =
          preferredChat?.targetUserId?.toString?.() || preferredChat?.targetUserId || "";

        setChatNotificationCount(unreadCount);
        setChatShortcutTarget(targetUserId);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
        }
      }
    };

    fetchChatSummary();
  }, [navigate]);

  const handleSendOrIgnore = async (status, toUserId) => {
    if (!toUserId || requestLoading || !Array.isArray(feed) || feed.length === 0) return;
    setRequestLoading(true);
    setRequestError("");
    const nextFeed = feed.filter((user) => (user?._id || user?.id) !== toUserId);
    try {
      await axios.post(
        BASE_URL + `/request/send/${status}/${encodeURIComponent(toUserId)}`,
        {},
        { withCredentials: true }
      );
      dispatch(addFeed(nextFeed));
    } catch (err) {
      const backendMessage =
        typeof err?.response?.data === "string"
          ? err.response.data
          : err?.response?.data?.message;
      if (backendMessage?.toLowerCase().includes("already exist")) {
        dispatch(addFeed(nextFeed));
      } else {
        setRequestError(backendMessage || "Failed to send request. Try again.");
      }
      console.error(err);
    } finally {
      setRequestLoading(false);
    }
  };

  const handleOpenChats = () => {
    if (chatShortcutTarget) {
      navigate(`/chat/${encodeURIComponent(chatShortcutTarget)}`);
      return;
    }

    navigate("/connections");
  };

  if (loading || !Array.isArray(feed)) {
    return <div className="py-16 text-center text-slate-300">Loading feed...</div>;
  }

  if (visibleFeed.length === 0) {
    return (
      <>
        <div className="py-16 text-center text-slate-400">No new profiles in feed.</div>
        <button
          type="button"
          onClick={handleOpenChats}
          className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-[0_18px_40px_rgba(34,211,238,0.35)] transition hover:scale-105 hover:from-blue-600 hover:to-cyan-500"
          aria-label="Open chats"
          title="Open chats"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-6 w-6"
          >
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.6 3.3c-.6.43-1.4 0-1.4-.74V5.5Zm4 2a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2H8Zm0 3.5a1 1 0 1 0 0 2h5a1 1 0 1 0 0-2H8Z" />
          </svg>
          {chatNotificationCount > 0 && (
            <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-500 px-1.5 py-0.5 text-center text-[10px] font-bold text-white">
              {chatNotificationCount > 99 ? "99+" : chatNotificationCount}
            </span>
          )}
        </button>
      </>
    );
  }

  return (
    <>
      <section className="flex flex-col items-center gap-2 py-1">
        <h1 className="text-center text-2xl sm:text-[1.7rem] font-semibold text-slate-100">Discover people</h1>
        <p className="text-center text-sm sm:text-base text-slate-400">
          Swipe through profiles and send connection requests.
        </p>

        <UserCard
          user={visibleFeed[0]}
          onIgnore={() => handleSendOrIgnore("ignored", visibleFeed[0]?._id || visibleFeed[0]?.id)}
          onSendRequest={() => handleSendOrIgnore("interested", visibleFeed[0]?._id || visibleFeed[0]?.id)}
          requestLoading={requestLoading}
        />
        {requestError && <p className="text-sm text-red-400">{requestError}</p>}
      </section>

      <button
        type="button"
        onClick={handleOpenChats}
        className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-[0_18px_40px_rgba(34,211,238,0.35)] transition hover:scale-105 hover:from-blue-600 hover:to-cyan-500"
        aria-label="Open chats"
        title="Open chats"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-6 w-6"
        >
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.6 3.3c-.6.43-1.4 0-1.4-.74V5.5Zm4 2a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2H8Zm0 3.5a1 1 0 1 0 0 2h5a1 1 0 1 0 0-2H8Z" />
        </svg>
        {chatNotificationCount > 0 && (
          <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-500 px-1.5 py-0.5 text-center text-[10px] font-bold text-white">
            {chatNotificationCount > 99 ? "99+" : chatNotificationCount}
          </span>
        )}
      </button>
    </>
  );
};

export default Feed;
