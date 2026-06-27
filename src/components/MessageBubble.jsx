import { motion } from "framer-motion";

export default function MessageBubble({ message, own }) {
  const time = new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const status = message.seen ? "✓✓" : message.delivered ? "✓" : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${own ? "justify-end" : "justify-start"}`}
    >
      <div className={`max-w-[78%] rounded-lg px-4 py-2 shadow-lg ${own ? "bg-primary text-white" : "bg-panel text-textMain"}`}>
        <p className={message.type === "emoji" ? "text-3xl leading-tight" : "whitespace-pre-wrap break-words leading-relaxed"}>
          {message.content}
        </p>
        <div className={`mt-1 flex items-center gap-2 text-right text-[11px] ${own ? "justify-end text-blue-100/80" : "text-textSoft"}`}>
          <span className="font-mono">{time}</span>
          {own && <span className={message.seen ? "font-semibold text-success" : "text-textSoft"}>{status}</span>}
        </div>
      </div>
    </motion.div>
  );
}
