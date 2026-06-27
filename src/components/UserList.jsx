import { Check, Clock, MessageCircle, Plus, UserCheck, X } from "lucide-react";
import Avatar from "./Avatar.jsx";

export default function UserList({ users, selectedUser, onSelect, onSendRequest, onAccept, onDecline, onlineUsers }) {
  return (
    <div className="space-y-2">
      {users.map((person) => {
        const isOnline = person.isOnline || onlineUsers.has(person._id);
        const active = selectedUser?._id === person._id;
        return (
          <div
            key={person._id}
            className={`rounded-lg border p-3 transition ${active ? "border-gold bg-field" : "border-white/10 bg-canvas/45 hover:bg-field/70"}`}
          >
            <button type="button" onClick={() => person.relationship === "friend" && onSelect(person)} className="flex w-full items-center gap-3 text-left">
              <div className="relative">
                <Avatar user={person} />
                {isOnline && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-panel bg-success animate-pulseGlow" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{person.displayName || person.username}</p>
                <p className="truncate text-xs text-textSoft">{isOnline ? "Online now" : "Offline"}</p>
              </div>
              {person.relationship === "friend" && <MessageCircle className="text-gold" size={18} />}
            </button>

            {person.relationship !== "friend" && (
              <div className="mt-3 flex gap-2">
                {person.relationship === "none" && (
                  <button onClick={() => onSendRequest(person)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-semibold">
                    <Plus size={16} /> Add
                  </button>
                )}
                {person.relationship === "outgoing" && (
                  <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-field px-3 py-2 text-sm text-textSoft">
                    <Clock size={16} /> Pending
                  </span>
                )}
                {person.relationship === "incoming" && (
                  <>
                    <button onClick={() => onAccept(person.requestId)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-success px-3 py-2 text-sm font-semibold">
                      <Check size={16} /> Accept
                    </button>
                    <button onClick={() => onDecline(person.requestId)} className="inline-flex items-center justify-center rounded-md bg-danger px-3 py-2">
                      <X size={16} />
                    </button>
                  </>
                )}
                {person.relationship === "accepted" && (
                  <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-success/20 px-3 py-2 text-sm text-green-200">
                    <UserCheck size={16} /> Connected
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
