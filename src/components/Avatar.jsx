import { UserRound } from "lucide-react";
import { SOCKET_URL } from "../api/client.js";

function avatarUrl(src) {
  if (!src) return "";
  if (src.startsWith("http") || src.startsWith("data:") || src.startsWith("blob:")) return src;
  return `${SOCKET_URL}${src}`;
}

export default function Avatar({ user, size = "md", className = "" }) {
  const sizeClass = {
    sm: "h-9 w-9",
    md: "h-11 w-11",
    lg: "h-16 w-16",
    xl: "h-24 w-24"
  }[size];

  const src = avatarUrl(user?.avatar);
  const crop = user?.avatarCrop || { x: 0, y: 0, scale: 1 };

  return (
    <div className={`${sizeClass} ${className} grid shrink-0 place-items-center overflow-hidden rounded-full border border-gold/30 bg-field text-textSoft`}>
      {src ? (
        <img
          src={src}
          alt={user?.displayName || user?.username || "Avatar"}
          className="h-full w-full object-cover"
          style={{
            transform: `translate(${crop.x || 0}px, ${crop.y || 0}px) scale(${crop.scale || 1})`
          }}
        />
      ) : (
        <UserRound size={size === "xl" ? 34 : 20} />
      )}
    </div>
  );
}
