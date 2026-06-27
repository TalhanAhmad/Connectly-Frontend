import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { SOCKET_URL } from "../api/client.js";
import { useAuth } from "./AuthContext.jsx";

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const [typingUsers, setTypingUsers] = useState(new Set());

  useEffect(() => {
    if (!token || !user) {
      setSocket(null);
      return;
    }

    const nextSocket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"]
    });

    setSocket(nextSocket);

    nextSocket.on("user_online", ({ userId }) => {
      setOnlineUsers((prev) => new Set(prev).add(userId));
    });

    nextSocket.on("user_offline", ({ userId }) => {
      setOnlineUsers((prev) => {
        const copy = new Set(prev);
        copy.delete(userId);
        return copy;
      });
    });

    nextSocket.on("typing", ({ from }) => {
      setTypingUsers((prev) => new Set(prev).add(from));
    });

    nextSocket.on("stop_typing", ({ from }) => {
      setTypingUsers((prev) => {
        const copy = new Set(prev);
        copy.delete(from);
        return copy;
      });
    });

    return () => {
      nextSocket.disconnect();
      setSocket(null);
      setTypingUsers(new Set());
    };
  }, [token, user]);

  const value = useMemo(() => ({ socket, onlineUsers, typingUsers }), [socket, onlineUsers, typingUsers]);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  return useContext(SocketContext);
}
