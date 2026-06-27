import { Camera, Save, Trash2, X } from "lucide-react";
import { useState } from "react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";

export default function ProfileModal({ open, onClose }) {
  const { user, updateUser, clearSession } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [crop, setCrop] = useState(user?.avatarCrop || { x: 0, y: 0, scale: 1 });
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const chooseFile = (event) => {
    const next = event.target.files?.[0];
    if (!next) return;
    setFile(next);
    setPreview(URL.createObjectURL(next));
  };

  const save = async () => {
    setBusy(true);
    try {
      let nextUser = user;
      const profile = await api.put("/users/profile", { displayName, bio });
      nextUser = profile.data.user;

      if (file) {
        const formData = new FormData();
        formData.append("avatar", file);
        const avatar = await api.post("/users/avatar", formData);
        nextUser = avatar.data.user;
      }

      const adjusted = await api.post("/users/avatar/adjust", crop);
      nextUser = adjusted.data.user;
      updateUser(nextUser);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    const confirmed = window.confirm("Delete your account, messages, friends, and avatar permanently?");
    if (!confirmed) return;
    await api.delete("/users/account");
    clearSession();
  };

  const previewUser = preview ? { ...user, avatar: preview, avatarCrop: crop } : { ...user, avatarCrop: crop };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-lg border border-white/10 bg-panel p-5 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">Profile</h2>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-md bg-field">
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="flex flex-col items-center gap-3">
            <Avatar user={previewUser} size="xl" />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-field px-3 py-2 text-sm font-semibold text-gold">
              <Camera size={16} /> Avatar
              <input className="hidden" type="file" accept="image/*" onChange={chooseFile} />
            </label>
            <div className="w-40 space-y-2 text-xs text-textSoft">
              <label className="block">
                X
                <input type="range" min="-40" max="40" value={crop.x} onChange={(event) => setCrop((prev) => ({ ...prev, x: Number(event.target.value) }))} className="w-full" />
              </label>
              <label className="block">
                Y
                <input type="range" min="-40" max="40" value={crop.y} onChange={(event) => setCrop((prev) => ({ ...prev, y: Number(event.target.value) }))} className="w-full" />
              </label>
              <label className="block">
                Zoom
                <input type="range" min="0.5" max="3" step="0.05" value={crop.scale} onChange={(event) => setCrop((prev) => ({ ...prev, scale: Number(event.target.value) }))} className="w-full" />
              </label>
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm text-textSoft">Display name</span>
              <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} className="w-full rounded-md bg-field px-4 py-3 outline-none ring-gold/40 focus:ring-2" maxLength={60} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-textSoft">Bio</span>
              <textarea value={bio} onChange={(event) => setBio(event.target.value)} className="min-h-28 w-full resize-none rounded-md bg-field px-4 py-3 outline-none ring-gold/40 focus:ring-2" maxLength={160} />
              <span className="mt-1 block text-right text-xs text-textSoft">{bio.length}/160</span>
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-between">
          <button onClick={deleteAccount} className="inline-flex items-center justify-center gap-2 rounded-md bg-danger px-4 py-3 font-semibold">
            <Trash2 size={17} /> Delete Account
          </button>
          <button onClick={save} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 font-semibold disabled:opacity-60">
            <Save size={17} /> {busy ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>
    </div>
  );
}
