import React, { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { BASE_URL } from "../utils/constants";
import { createSocketConnection, disconnectSocket } from "../utils/socket";
import {
  getAvatarSrc,
  getConnectionDisplayName,
  getConnectionIdentifier,
  getFallbackPhoto,
  normalizeConnectionsPayload,
} from "../utils/connectionHelpers";

const formatMessageTime = (value) => {
  if (!value) return "";

  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
};

const getChatKey = (firstUserId, secondUserId) => {
  return [firstUserId, secondUserId].filter(Boolean).sort().join(":");
};

const appendMessage = (messages, message) => {
  const nextMessages = messages || [];
  const existingIndex = nextMessages.findIndex((item) => {
    return (
      (message.clientTempId && item.clientTempId === message.clientTempId) ||
      (message.id && item.id === message.id)
    );
  });

  if (existingIndex >= 0) {
    const mergedMessage = {
      ...nextMessages[existingIndex],
      ...message,
    };

    return nextMessages.map((item, index) => {
      return index === existingIndex ? mergedMessage : item;
    });
  }

  return [...nextMessages, message];
};

const updateMessagesStatus = (messages, messageIds, statusPatch) => {
  if (!Array.isArray(messages) || messages.length === 0 || !Array.isArray(messageIds) || messageIds.length === 0) {
    return messages;
  }

  const idSet = new Set(messageIds);

  return messages.map((message) => {
    if (!idSet.has(message.id)) {
      return message;
    }

    return {
      ...message,
      ...statusPatch,
    };
  });
};

const normalizeIncomingMessage = (payload, loggedInUserId) => {
  if (!payload) return null;

  const senderId =
    payload.senderId ||
    payload.fromUserId ||
    payload.userId ||
    payload.sender?._id ||
    payload.sender;

  return {
    id: payload._id || payload.id || payload.clientTempId || `${Date.now()}`,
    clientTempId: payload.clientTempId,
    sender: senderId === loggedInUserId ? "me" : "them",
    text: payload.text || payload.message || "",
    createdAt: payload.createdAt || payload.timestamp || new Date().toISOString(),
    senderId,
    receiverId:
      payload.receiverId ||
      payload.toUserId ||
      payload.targetUserId ||
      payload.receiver?._id ||
      payload.receiver,
    deliveredAt: payload.deliveredAt || null,
    seenAt: payload.seenAt || null,
  };
};

const normalizeStoredMessage = (message, loggedInUserId) => ({
  id: message._id || message.id,
  sender: message.senderId?.toString?.() === loggedInUserId ? "me" : "them",
  text: message.text || "",
  createdAt: message.createdAt,
  senderId: message.senderId?.toString?.() || message.senderId,
  receiverId: message.receiverId?.toString?.() || message.receiverId,
  deliveredAt: message.deliveredAt || null,
  seenAt: message.seenAt || null,
});

const getMessageStatusLabel = (message) => {
  if (message.seenAt) return "Seen";
  if (message.deliveredAt) return "Delivered";
  return "Sent";
};

const Chat = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { connectionId = "" } = useParams();
  const loggedInUser = useSelector((store) => store.user);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const currentTypingTargetRef = useRef(null);
  const selectedChatIdRef = useRef(connectionId);

  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [messageMap, setMessageMap] = useState({});
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [chatError, setChatError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [unreadCountMap, setUnreadCountMap] = useState({});
  const [typingMap, setTypingMap] = useState({});
  const [summaryMap, setSummaryMap] = useState({});
  const [onlineUserMap, setOnlineUserMap] = useState({});
  const [loadedChatMap, setLoadedChatMap] = useState({});

  useEffect(() => {
    const fetchConnections = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await axios.get(BASE_URL + "/connections", {
          withCredentials: true,
        });

        const payload = res?.data?.data ?? res?.data?.connections ?? res?.data ?? [];
        const normalizedConnections = normalizeConnectionsPayload(payload, loggedInUser?._id);

        setConnections(normalizedConnections);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }

        setError("Failed to load chats.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchConnections();
  }, [location.state, loggedInUser?._id, navigate]);

  const selectedConnection = useMemo(() => {
    const selectedFromList = connections.find(
      (item) => getConnectionIdentifier(item) === connectionId
    );

    if (selectedFromList) {
      return selectedFromList;
    }

    const stateConnection = location.state?.connection;
    if (getConnectionIdentifier(stateConnection) === connectionId) {
      return stateConnection;
    }

    return null;
  }, [connectionId, connections, location.state]);

  const filteredConnections = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (!normalizedSearch) {
      return connections;
    }

    return connections.filter((item) =>
      getConnectionDisplayName(item).toLowerCase().includes(normalizedSearch)
    );
  }, [connections, searchTerm]);

  const selectedMessages = useMemo(() => {
    if (!selectedConnection) return [];

    const selectedId = getConnectionIdentifier(selectedConnection);
    const chatKey = getChatKey(loggedInUser?._id, selectedId);
    return messageMap[chatKey] || [];
  }, [loggedInUser?._id, messageMap, selectedConnection]);
  const selectedChatKey = useMemo(() => {
    const selectedId = getConnectionIdentifier(selectedConnection);
    if (!selectedId || !loggedInUser?._id) {
      return "";
    }

    return getChatKey(loggedInUser._id, selectedId);
  }, [loggedInUser?._id, selectedConnection]);

  const avatarSrc = useMemo(
    () => (selectedConnection ? getAvatarSrc(selectedConnection) : ""),
    [selectedConnection]
  );
  const fallbackPhoto = useMemo(
    () => getFallbackPhoto(selectedConnection),
    [selectedConnection]
  );
  const connectionName = useMemo(
    () => getConnectionDisplayName(selectedConnection),
    [selectedConnection]
  );
  const isSelectedConnectionTyping = selectedChatKey ? Boolean(typingMap[selectedChatKey]) : false;
  const isSelectedConnectionOnline = Boolean(
    selectedConnection && onlineUserMap[getConnectionIdentifier(selectedConnection)]
  );

  useEffect(() => {
    selectedChatIdRef.current = connectionId;
  }, [connectionId]);

  useEffect(() => {
    if (!loggedInUser?._id) {
      return undefined;
    }

    const socket = createSocketConnection();
    socketRef.current = socket;

    return () => {
      disconnectSocket();
      socketRef.current = null;
    };
  }, [loggedInUser?._id]);

  useEffect(() => {
    if (!socketRef.current || !loggedInUser?._id) {
      return undefined;
    }

    const socket = socketRef.current;

    const handleIncomingMessage = (payload) => {
      const message = normalizeIncomingMessage(payload, loggedInUser._id);

      if (!message?.text) {
        return;
      }

      const counterpartId = message.sender === "me" ? message.receiverId : message.senderId;
      if (!counterpartId) {
        return;
      }

      const chatKey = getChatKey(loggedInUser._id, counterpartId);

      setMessageMap((currentMap) => ({
        ...currentMap,
        [chatKey]: appendMessage(currentMap[chatKey] || [], message),
      }));
      setSummaryMap((currentMap) => ({
        ...currentMap,
        [chatKey]: message,
      }));

      setTypingMap((currentMap) => ({
        ...currentMap,
        [chatKey]: false,
      }));

      if (message.sender !== "me" && counterpartId !== selectedChatIdRef.current) {
        setUnreadCountMap((currentMap) => ({
          ...currentMap,
          [chatKey]: (currentMap[chatKey] || 0) + 1,
        }));
      }

      setIsSending(false);
    };

    const handleMessagesDelivered = (payload) => {
      const roomIds = payload?.roomId?.split("-") || [];
      const counterpartId = roomIds.find((id) => id !== loggedInUser._id);
      if (!counterpartId) {
        return;
      }

      const chatKey = getChatKey(loggedInUser._id, counterpartId);
      const statusPatch = { deliveredAt: payload?.deliveredAt || new Date().toISOString() };

      setMessageMap((currentMap) => ({
        ...currentMap,
        [chatKey]: updateMessagesStatus(currentMap[chatKey] || [], payload?.messageIds || [], statusPatch),
      }));
      setSummaryMap((currentMap) => ({
        ...currentMap,
        [chatKey]: currentMap[chatKey]
          ? { ...currentMap[chatKey], ...statusPatch }
          : currentMap[chatKey],
      }));
    };

    const handleMessagesSeen = (payload) => {
      const roomIds = payload?.roomId?.split("-") || [];
      const counterpartId = roomIds.find((id) => id !== loggedInUser._id);
      if (!counterpartId) {
        return;
      }

      const chatKey = getChatKey(loggedInUser._id, counterpartId);
      const statusPatch = {
        deliveredAt: payload?.deliveredAt || payload?.seenAt || new Date().toISOString(),
        seenAt: payload?.seenAt || new Date().toISOString(),
      };

      setMessageMap((currentMap) => ({
        ...currentMap,
        [chatKey]: updateMessagesStatus(currentMap[chatKey] || [], payload?.messageIds || [], statusPatch),
      }));
      setSummaryMap((currentMap) => ({
        ...currentMap,
        [chatKey]: currentMap[chatKey]
          ? { ...currentMap[chatKey], ...statusPatch }
          : currentMap[chatKey],
      }));
      setUnreadCountMap((currentMap) => ({
        ...currentMap,
        [chatKey]: counterpartId === selectedChatIdRef.current ? 0 : currentMap[chatKey] || 0,
      }));
    };

    const handleTypingStarted = (payload) => {
      const counterpartId = payload?.senderId;
      if (!counterpartId || counterpartId === loggedInUser._id) {
        return;
      }

      const chatKey = getChatKey(loggedInUser._id, counterpartId);
      setTypingMap((currentMap) => ({
        ...currentMap,
        [chatKey]: true,
      }));
    };

    const handleTypingStopped = (payload) => {
      const counterpartId = payload?.senderId;
      if (!counterpartId || counterpartId === loggedInUser._id) {
        return;
      }

      const chatKey = getChatKey(loggedInUser._id, counterpartId);
      setTypingMap((currentMap) => ({
        ...currentMap,
        [chatKey]: false,
      }));
    };

    const handlePresenceSnapshot = (payload) => {
      const snapshotMap = (payload?.onlineUserIds || []).reduce((accumulator, userId) => {
        accumulator[userId] = true;
        return accumulator;
      }, {});

      setOnlineUserMap(snapshotMap);
    };

    const handleUserPresence = (payload) => {
      if (!payload?.userId) {
        return;
      }

      setOnlineUserMap((currentMap) => ({
        ...currentMap,
        [payload.userId]: payload.isOnline,
      }));
    };

    const handleChatError = (payload) => {
      setIsSending(false);
      if (payload?.message) {
        setChatError(payload.message);
      }
    };

    socket.on("presenceSnapshot", handlePresenceSnapshot);
    socket.on("userPresence", handleUserPresence);
    socket.on("messageReceived", handleIncomingMessage);
    socket.on("messagesDelivered", handleMessagesDelivered);
    socket.on("messagesSeen", handleMessagesSeen);
    socket.on("typingStarted", handleTypingStarted);
    socket.on("typingStopped", handleTypingStopped);
    socket.on("chatError", handleChatError);

    return () => {
      socket.off("presenceSnapshot", handlePresenceSnapshot);
      socket.off("userPresence", handleUserPresence);
      socket.off("messageReceived", handleIncomingMessage);
      socket.off("messagesDelivered", handleMessagesDelivered);
      socket.off("messagesSeen", handleMessagesSeen);
      socket.off("typingStarted", handleTypingStarted);
      socket.off("typingStopped", handleTypingStopped);
      socket.off("chatError", handleChatError);
    };
  }, [loggedInUser?._id]);

  useEffect(() => {
    if (!socketRef.current || !loggedInUser?._id || connections.length === 0) {
      return;
    }

    connections.forEach((connection) => {
      const targetUserId = getConnectionIdentifier(connection);
      if (!targetUserId) {
        return;
      }

      socketRef.current.emit("joinChat", { targetUserId });
    });
  }, [connections, loggedInUser?._id]);

  useEffect(() => {
    if (!loggedInUser?._id) {
      return;
    }

    const fetchChatSummary = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/chat/summary`, {
          withCredentials: true,
        });

        const summaries = res?.data?.summaries || [];
        const nextUnreadMap = {};
        const nextSummaryMap = {};

        summaries.forEach((summary) => {
          const targetUserId = summary?.targetUserId?.toString?.() || summary?.targetUserId;
          if (!targetUserId) {
            return;
          }

          const chatKey = getChatKey(loggedInUser._id, targetUserId);
          nextUnreadMap[chatKey] = summary?.unreadCount || 0;
          if (summary?.lastMessage) {
            nextSummaryMap[chatKey] = normalizeStoredMessage(summary.lastMessage, loggedInUser._id);
          }
        });

        setUnreadCountMap((currentMap) => ({
          ...nextUnreadMap,
          ...currentMap,
        }));
        setSummaryMap((currentMap) => ({
          ...nextSummaryMap,
          ...currentMap,
        }));
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
        }
      }
    };

    fetchChatSummary();
  }, [loggedInUser?._id, navigate]);

  useEffect(() => {
    const selectedId = getConnectionIdentifier(selectedConnection);
    if (!selectedId || !loggedInUser?._id) {
      return;
    }

    const chatKey = getChatKey(loggedInUser._id, selectedId);

    if (loadedChatMap[chatKey]) {
      return;
    }

    const fetchMessages = async () => {
      setMessagesLoading(true);
      setChatError("");

      try {
        const res = await axios.get(`${BASE_URL}/chat/${encodeURIComponent(selectedId)}`, {
          withCredentials: true,
        });

        const normalizedMessages = (res?.data?.messages || []).map((message) =>
          normalizeStoredMessage(message, loggedInUser._id)
        );

        setMessageMap((currentMap) => ({
          ...currentMap,
          [chatKey]: normalizedMessages,
        }));
        if (normalizedMessages.length > 0) {
          setSummaryMap((currentMap) => ({
            ...currentMap,
            [chatKey]: normalizedMessages[normalizedMessages.length - 1],
          }));
        }
        setLoadedChatMap((currentMap) => ({
          ...currentMap,
          [chatKey]: true,
        }));
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login");
          return;
        }

        setChatError(err?.response?.data?.message || "Failed to load chat messages.");
      } finally {
        setMessagesLoading(false);
      }
    };

    fetchMessages();
  }, [selectedConnection, loggedInUser?._id, loadedChatMap, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [selectedMessages, messagesLoading]);

  useEffect(() => {
    if (!selectedChatKey) {
      return;
    }

    setUnreadCountMap((currentMap) => ({
      ...currentMap,
      [selectedChatKey]: 0,
    }));

    const selectedId = getConnectionIdentifier(selectedConnection);
    if (!socketRef.current || !selectedId) {
      return;
    }

    socketRef.current.emit("markMessagesSeen", {
      targetUserId: selectedId,
    });

    setMessageMap((currentMap) => ({
      ...currentMap,
      [selectedChatKey]: (currentMap[selectedChatKey] || []).map((message) => {
        if (message.sender !== "them" || message.seenAt) {
          return message;
        }

        const seenAt = new Date().toISOString();
        return {
          ...message,
          deliveredAt: message.deliveredAt || seenAt,
          seenAt,
        };
      }),
    }));
  }, [selectedChatKey, selectedConnection]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      if (socketRef.current && currentTypingTargetRef.current) {
        socketRef.current.emit("typingStop", {
          targetUserId: currentTypingTargetRef.current,
        });
      }
    };
  }, []);

  const emitTypingStop = (targetUserId) => {
    if (!socketRef.current || !targetUserId) {
      return;
    }

    socketRef.current.emit("typingStop", { targetUserId });
    currentTypingTargetRef.current = null;
  };

  const handleDraftChange = (event) => {
    const nextValue = event.target.value;
    const selectedId = getConnectionIdentifier(selectedConnection);

    setDraft(nextValue);

    if (!socketRef.current || !selectedId) {
      return;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (!nextValue.trim()) {
      emitTypingStop(selectedId);
      return;
    }

    socketRef.current.emit("typingStart", { targetUserId: selectedId });
    currentTypingTargetRef.current = selectedId;

    typingTimeoutRef.current = setTimeout(() => {
      emitTypingStop(selectedId);
    }, 1200);
  };

  const handleSelectConnection = (user) => {
    const id = getConnectionIdentifier(user);
    if (!id) return;

    navigate(`/chat/${encodeURIComponent(id)}`, {
      state: { connection: user },
    });
  };

  const handleSendMessage = () => {
    const trimmedDraft = draft.trim();
    const selectedId = getConnectionIdentifier(selectedConnection);
    if (!trimmedDraft || !selectedConnection || !selectedId || !loggedInUser?._id) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    emitTypingStop(selectedId);
    setChatError("");
    setIsSending(true);

    const chatKey = getChatKey(loggedInUser._id, selectedId);
    const clientTempId = `${loggedInUser._id}-${selectedId}-${Date.now()}`;
    const outgoingMessage = {
      id: clientTempId,
      clientTempId,
      sender: "me",
      text: trimmedDraft,
      createdAt: new Date().toISOString(),
      senderId: loggedInUser._id,
      receiverId: selectedId,
      deliveredAt: null,
      seenAt: null,
    };

    setMessageMap((currentMap) => ({
      ...currentMap,
      [chatKey]: appendMessage(
        currentMap[chatKey] || [],
        outgoingMessage
      ),
    }));

    socketRef.current?.emit("sendMessage", {
      targetUserId: selectedId,
      text: trimmedDraft,
      clientTempId,
    });

    setDraft("");
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-10 text-center text-slate-300">Loading chat...</div>;
  }

  if (error) {
    return <div className="max-w-5xl mx-auto px-4 py-10 text-center text-red-400">{error}</div>;
  }

  if (!selectedConnection) {
    return <div className="max-w-5xl mx-auto px-4 py-10 text-center text-slate-400">No chat selected.</div>;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="overflow-hidden rounded-[28px] border border-slate-800 bg-[linear-gradient(145deg,rgba(2,6,23,0.96),rgba(15,23,42,0.94))] shadow-[0_20px_60px_rgba(2,6,23,0.5)]">
        <div className="grid min-h-[76vh] grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)]">
          <aside className="border-b border-slate-800 lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-800 p-4">
              <button
                type="button"
                onClick={() => navigate("/connections")}
                className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-3 py-2 text-sm text-slate-200 transition hover:border-blue-500/50 hover:bg-slate-800"
              >
                <span aria-hidden="true">&lt;</span>
                Back
              </button>

              <label className="flex items-center gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/80 px-4 py-3 ring-1 ring-inset ring-blue-500/10 transition focus-within:border-blue-500/60 focus-within:ring-blue-500/30">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="h-4 w-4 flex-shrink-0 text-slate-400"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search chats"
                  className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
                />
              </label>
            </div>

            <div className="max-h-[calc(76vh-118px)] overflow-y-auto">
              {filteredConnections.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-slate-400">
                  No chats match your search.
                </div>
              )}

              {filteredConnections.map((user, index) => {
                const id = getConnectionIdentifier(user);
                const chatKey = getChatKey(loggedInUser?._id, id);
                const isActive = id === connectionId;
                const userAvatar = getAvatarSrc(user);
                const userFallback = getFallbackPhoto(user);
                const userName = getConnectionDisplayName(user);
                const latestMessage = messageMap[chatKey]?.[messageMap[chatKey].length - 1] || summaryMap[chatKey];
                const unreadCount = unreadCountMap[chatKey] || 0;
                const isTyping = Boolean(typingMap[chatKey]);
                const isOnline = Boolean(onlineUserMap[id]);
                const preview = isTyping
                  ? "Typing..."
                  : latestMessage?.text || user?.about || "Start chatting";
                const latestTime = latestMessage?.createdAt
                  ? formatMessageTime(latestMessage.createdAt)
                  : "";

                return (
                  <button
                    key={id || `${userName}-${index}`}
                    type="button"
                    onClick={() => handleSelectConnection(user)}
                    className={`flex w-full items-center gap-3 border-b border-slate-800/90 px-4 py-4 text-left transition ${
                      isActive
                        ? "bg-gradient-to-r from-blue-500/12 to-cyan-400/10"
                        : "hover:bg-slate-900/70"
                    }`}
                  >
                    <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-full bg-slate-800 ring-1 ring-slate-700">
                      <img
                        src={userAvatar}
                        alt={userName}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = userFallback;
                        }}
                      />
                      <span
                        className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-slate-950 ${
                          isOnline ? "bg-cyan-400" : "bg-slate-600"
                        }`}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-slate-100">{userName}</p>
                        <div className="flex items-center gap-2">
                          {unreadCount > 0 && (
                            <span className="min-w-5 rounded-full bg-cyan-400 px-1.5 py-0.5 text-center text-[10px] font-semibold text-slate-950">
                              {unreadCount}
                            </span>
                          )}
                          <span className="text-[11px] text-slate-500">{latestTime}</span>
                        </div>
                      </div>
                      <p className={`mt-1 truncate text-xs ${isTyping ? "text-cyan-300" : "text-slate-400"}`}>
                        {preview}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="flex min-h-[76vh] flex-col">
            <header className="flex items-center gap-4 border-b border-slate-800 px-5 py-4">
              <div className="relative h-14 w-14 overflow-hidden rounded-full bg-slate-800 ring-1 ring-slate-700">
                <img
                  src={avatarSrc}
                  alt={connectionName}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = fallbackPhoto;
                  }}
                />
                <span
                  className={`absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-slate-950 ${
                    isSelectedConnectionOnline ? "bg-cyan-400" : "bg-slate-600"
                  }`}
                />
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-xl font-semibold text-slate-100">{connectionName}</h1>
                <p className="mt-1 truncate text-sm text-slate-400">
                  {isSelectedConnectionTyping
                    ? `${selectedConnection?.firstName || connectionName} is typing...`
                    : isSelectedConnectionOnline
                      ? "Online now"
                      : selectedConnection?.about || "Talk, collaborate, and keep the connection moving."}
                </p>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.08),transparent_30%),linear-gradient(180deg,rgba(15,23,42,0.72),rgba(2,6,23,0.92))] px-5 py-6">
              <div className="mx-auto flex max-w-3xl flex-col gap-4">
                {messagesLoading && (
                  <div className="text-center text-sm text-slate-400">Loading messages...</div>
                )}

                {!messagesLoading && chatError && (
                  <div className="text-center text-sm text-red-400">{chatError}</div>
                )}

                {!messagesLoading && !chatError && selectedMessages.length === 0 && (
                  <div className="text-center text-sm text-slate-400">
                    No messages yet. Start the conversation.
                  </div>
                )}

                {selectedMessages.map((message) => {
                  const isMine = message.sender === "me";

                  return (
                    <div
                      key={message.id}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`w-fit max-w-[78%] rounded-[20px] px-4 py-2.5 text-sm leading-6 shadow-[0_10px_30px_rgba(15,23,42,0.25)] ${
                          isMine
                            ? "rounded-br-md bg-gradient-to-r from-blue-500 to-cyan-400 text-white"
                            : "rounded-bl-md border border-slate-700 bg-slate-900/90 text-slate-100"
                        }`}
                      >
                        <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                          <p className="min-w-0 whitespace-pre-wrap break-words">
                            {message.text}
                          </p>
                          <span
                            className={`ml-auto shrink-0 self-end text-[11px] leading-none ${
                              isMine ? "text-blue-100/90" : "text-slate-400"
                            }`}
                          >
                            {formatMessageTime(message.createdAt)}
                          </span>
                          {isMine && (
                            <span className="shrink-0 self-end text-[11px] leading-none text-blue-100/80">
                              {getMessageStatusLabel(message)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="border-t border-slate-800 bg-slate-950/90 px-4 py-4">
              <div className="mx-auto flex max-w-3xl items-center gap-3">
                <button
                  type="button"
                  className="grid h-11 w-11 place-items-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-blue-500/50 hover:text-white"
                  aria-label="Add attachment"
                  title="Add attachment"
                >
                  +
                </button>

                <input
                  type="text"
                  value={draft}
                  onChange={handleDraftChange}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage();
                    }
                  }}
                  placeholder={`Message ${selectedConnection?.firstName || "your connection"}...`}
                  className="h-12 w-full rounded-full border border-slate-700 bg-slate-900/80 px-5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-blue-500"
                />

                <button
                  type="button"
                  onClick={handleSendMessage}
                  disabled={isSending}
                  className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-[0_10px_25px_rgba(56,189,248,0.3)] transition hover:from-blue-600 hover:to-cyan-500"
                  aria-label="Send message"
                  title="Send message"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5"
                  >
                    <path d="M3.4 20.4 21 12 3.4 3.6c-.8-.39-1.63.37-1.36 1.22l2.1 6.58a1 1 0 0 0 .95.7h7.17a.75.75 0 0 1 0 1.5H5.13a1 1 0 0 0-.95.7l-2.1 6.58c-.27.85.56 1.61 1.36 1.22Z" />
                  </svg>
                </button>
              </div>
              <div className="mx-auto mt-2 flex max-w-3xl items-center justify-between px-1 text-xs">
                <span className="text-slate-500">{isSending ? "Sending..." : " "}</span>
                <span className="text-red-400">{!messagesLoading && chatError ? chatError : " "}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Chat;
