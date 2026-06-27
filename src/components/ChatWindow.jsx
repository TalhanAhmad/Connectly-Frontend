import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
import { Smile, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";
import Avatar from "./Avatar.jsx";
import MessageBubble from "./MessageBubble.jsx";
import TypingDots from "./TypingDots.jsx";

export default function ChatWindow({ selectedUser }) {
  const { user } = useAuth();
  const { socket, typingUsers } = useSocket();
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [loading, setLoading] = useState(false);
  const typingTimeout = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!selectedUser) return;
    setLoading(true);
    api
      .get(`/messages/${selectedUser._id}`)
      .then(({ data }) => {
        setMessages(data.messages);
        data.messages
          .filter((message) => message.receiver._id === user._id && !message.seen)
          .forEach((message) => socket?.emit("mark_seen", { messageId: message._id, fromUserId: message.sender._id }));
      })
      .finally(() => setLoading(false));
  }, [selectedUser?._id, user?._id, socket]);

  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (message) => {
      const senderId = message.sender?._id || message.sender;
      if (senderId === selectedUser?._id) {
        setMessages((prev) => [...prev, message]);
        socket.emit("mark_seen", { messageId: message._id, fromUserId: senderId });
      }
    };

    const onDelivered = ({ message }) => {
      if (message?.receiver?._id === selectedUser?._id) {
        setMessages((prev) => {
          const exists = prev.some((item) => item._id === message._id);
          return exists ? prev.map((item) => (item._id === message._id ? message : item)) : [...prev, message];
        });
      }
    };

    const onSeen = ({ messageId, seenAt }) => {
      setMessages((prev) => prev.map((message) => (message._id === messageId ? { ...message, seen: true, seenAt } : message)));
    };

    socket.on("new_message", onNewMessage);
    socket.on("message_delivered", onDelivered);
    socket.on("message_seen", onSeen);
    return () => {
      socket.off("new_message", onNewMessage);
      socket.off("message_delivered", onDelivered);
      socket.off("message_seen", onSeen);
    };
  }, [socket, selectedUser?._id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedUser?._id]);

  const send = (event, overrideContent, overrideType) => {
    event?.preventDefault();
    const trimmed = (overrideContent ?? content).trim();
    if (!trimmed || !selectedUser || !socket) return;

    socket.emit("send_message", { to: selectedUser._id, content: trimmed, type: overrideType || "text" });
    setContent("");
    setShowEmoji(false);
    socket.emit("typing_stop", { to: selectedUser._id });
  };

  const handleTyping = (value) => {
    setContent(value);
    if (!socket || !selectedUser) return;
    socket.emit("typing_start", { to: selectedUser._id });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => socket.emit("typing_stop", { to: selectedUser._id }), 900);
  };

  if (!selectedUser) {
    return (
      <section className="grid h-full place-items-center bg-canvas px-6 text-center">
        <div>
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-lg border border-gold/30 bg-panel text-gold">
            <Smile />
          </div>
          <h2 className="text-2xl font-bold">Pick a friend to start chatting</h2>
          <p className="mt-2 max-w-sm text-textSoft">Friend requests unlock conversations, then messages update instantly with delivery and seen ticks.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full min-h-0 flex-col bg-canvas">
      <header className="flex items-center justify-between border-b border-white/10 bg-panel px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar user={selectedUser} />
          <div className="min-w-0">
            <h2 className="truncate font-semibold">{selectedUser.displayName || selectedUser.username}</h2>
            <p className="text-xs text-textSoft">{selectedUser.isOnline ? "Online" : "Last seen recently"}</p>
          </div>
        </div>
      </header>

      <div className="scrollbar-soft min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-5">
        {loading && <p className="text-sm text-textSoft">Loading messages...</p>}
        {!loading &&
          messages.map((message) => (
            <MessageBubble key={message._id} message={message} own={(message.sender?._id || message.sender) === user._id} />
          ))}
        {typingUsers.has(selectedUser._id) && <TypingDots />}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="relative border-t border-white/10 bg-panel p-3">
        {showEmoji && (
          <div className="absolute bottom-20 left-3 z-20">
            <Picker
              data={data}
              theme="dark"
              onEmojiSelect={(emoji) => {
                if (!content.trim()) send(null, emoji.native, "emoji");
                else setContent((prev) => `${prev}${emoji.native}`);
              }}
            />
          </div>
        )}
        <div className="flex items-end gap-2">
          <button type="button" onClick={() => setShowEmoji((value) => !value)} className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-field text-gold">
            <Smile size={20} />
          </button>
          <textarea
            rows={1}
            value={content}
            onChange={(event) => handleTyping(event.target.value)}
            placeholder="Message"
            className="max-h-32 min-h-11 flex-1 resize-none rounded-md border border-white/10 bg-field px-4 py-3 outline-none ring-gold/40 focus:ring-2"
          />
          <button type="submit" className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-primary text-white">
            <Send size={19} />
          </button>
        </div>
      </form>
    </section>
  );
}
