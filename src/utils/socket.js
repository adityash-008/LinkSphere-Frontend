import { io } from "socket.io-client";
import { BASE_URL } from "./constants";

let socket;

export const createSocketConnection = () => {
  if (socket?.connected) {
    return socket;
  }

  if (!socket) {
    socket = io(BASE_URL, {
      withCredentials: true,
      transports: ["websocket"],
    });
  }

  return socket;
};

export const disconnectSocket = () => {
  if (!socket) {
    return;
  }

  socket.disconnect();
  socket = null;
};
