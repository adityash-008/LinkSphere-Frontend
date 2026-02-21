import React, { useEffect, useState } from 'react'
import { BASE_URL } from '../utils/constants'
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { addFeed } from '../utils/feedSlice'
import UserCard from './UserCard';

const Feed = () => {
  const feed = useSelector((store) => store.feed)
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState("");

  const getFeed = async () => {
    if (Array.isArray(feed) && feed.length > 0) return
    setLoading(true);
    try {
      const res = await axios.get(BASE_URL + "/feed", { withCredentials: true });
      const users = Array.isArray(res?.data) ? res.data : [];
      dispatch(addFeed(users));
    } catch (err) {
      console.error(err)
      dispatch(addFeed([]));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getFeed();
  }, [])

  const handleSendOrIgnore = async (status, toUserId) => {
    if (!toUserId || requestLoading || !Array.isArray(feed) || feed.length === 0) return;
    setRequestLoading(true);
    setRequestError("");
    const nextFeed = feed.slice(1);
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

  if (loading) {
    return <div className="text-center py-10">Loading feed...</div>;
  }

  if (Array.isArray(feed) && feed.length === 0) {
    return <div className="text-center py-10">No new profiles in feed.</div>;
  }

  if (!Array.isArray(feed) || feed.length === 0) {
    return <div className="text-center py-10">Loading feed...</div>;
  }

  return (
    <div className="flex flex-col items-center mt-6 mb-12 gap-3">
      <UserCard
        user={feed[0]}
        onIgnore={() => handleSendOrIgnore("ignored", feed[0]?._id || feed[0]?.id)}
        onSendRequest={() => handleSendOrIgnore("interested", feed[0]?._id || feed[0]?.id)}
        requestLoading={requestLoading}
      />
      {requestError && <p className="text-red-400 text-sm">{requestError}</p>}
    </div>
  )
}

export default Feed
