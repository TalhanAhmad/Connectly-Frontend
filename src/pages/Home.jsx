import { LogOut, Menu, Search, UserRound, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import api from "../api/client.js";
import Avatar from "../components/Avatar.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import ProfileModal from "../components/ProfileModal.jsx";
import UserList from "../components/UserList.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocket } from "../context/SocketContext.jsx";

export default function Home() {
  const { user, logout } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const loadUsers = async () => {
    const { data } = await api.get("/users");
    setUsers(data.users);
    setSelectedUser((prev) => {
      if (!prev) return prev;
      const updated = data.users.find((person) => person._id === prev._id);
      return updated?.relationship === "friend" ? updated : null;
    });
  };

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => loadUsers();
    socket.on("friend_request_received", refresh);
    socket.on("request_accepted", refresh);
    socket.on("user_deleted", refresh);
    socket.on("user_online", refresh);
    socket.on("user_offline", refresh);
    return () => {
      socket.off("friend_request_received", refresh);
      socket.off("request_accepted", refresh);
      socket.off("user_deleted", refresh);
      socket.off("user_online", refresh);
      socket.off("user_offline", refresh);
    };
  }, [socket]);

  const filteredUsers = useMemo(() => {
    const lower = query.toLowerCase();
    return users.filter((person) => {
      const name = `${person.username} ${person.displayName || ""} ${person.bio || ""}`.toLowerCase();
      return name.includes(lower);
    });
  }, [users, query]);

  const sendRequest = async (person) => {
    await api.post(`/friends/request/${person._id}`);
    await loadUsers();
  };

  const accept = async (requestId) => {
    await api.put(`/friends/accept/${requestId}`);
    await loadUsers();
  };

  const decline = async (requestId) => {
    await api.put(`/friends/decline/${requestId}`);
    await loadUsers();
  };

  const sidebar = (
    <aside className="flex h-full min-h-0 w-full flex-col border-r border-white/10 bg-panel md:w-80">
      <div className="border-b border-white/10 p-4">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar user={user} />
            <div className="min-w-0">
              <p className="truncate font-bold">Connectly</p>
              <p className="truncate text-xs text-textSoft">{user.displayName || user.username}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setProfileOpen(true)} className="grid h-9 w-9 place-items-center rounded-md bg-field text-gold">
              <UserRound size={17} />
            </button>
            <button onClick={logout} className="grid h-9 w-9 place-items-center rounded-md bg-field text-textSoft">
              <LogOut size={17} />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-md bg-field px-3 py-2">
          <Search size={17} className="text-textSoft" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search people" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-textSoft" />
        </div>
      </div>

      <div className="scrollbar-soft min-h-0 flex-1 overflow-y-auto p-3">
        <UserList
          users={filteredUsers}
          selectedUser={selectedUser}
          onSelect={(person) => {
            setSelectedUser(person);
            setDrawerOpen(false);
          }}
          onSendRequest={sendRequest}
          onAccept={accept}
          onDecline={decline}
          onlineUsers={onlineUsers}
        />
      </div>
    </aside>
  );

  return (
    <main className="h-screen overflow-hidden bg-canvas text-textMain">
      <div className="flex h-full">
        <div className="hidden md:block">{sidebar}</div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-3 border-b border-white/10 bg-panel px-3 py-2 md:hidden">
            <button onClick={() => setDrawerOpen(true)} className="grid h-10 w-10 place-items-center rounded-md bg-field">
              <Menu />
            </button>
            <span className="font-bold">Connectly</span>
          </div>
          <ChatWindow selectedUser={selectedUser} />
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 md:hidden">
          <div className="h-full w-[88vw] max-w-sm">
            <div className="absolute left-[88vw] top-3">
              <button onClick={() => setDrawerOpen(false)} className="grid h-10 w-10 place-items-center rounded-md bg-panel">
                <X />
              </button>
            </div>
            {sidebar}
          </div>
        </div>
      )}

      <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} />
    </main>
  );
}
