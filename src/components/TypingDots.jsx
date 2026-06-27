export default function TypingDots() {
  return (
    <div className="flex items-center gap-2 text-sm text-textSoft">
      <span>User is typing</span>
      <span className="flex gap-1">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="h-1.5 w-1.5 rounded-full bg-gold animate-typingBounce" style={{ animationDelay: `${dot * 120}ms` }} />
        ))}
      </span>
    </div>
  );
}
