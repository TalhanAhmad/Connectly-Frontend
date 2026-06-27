import AuthForm from "../components/AuthForm.jsx";

export default function AuthPage({ mode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-4">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(26,60,110,.32),transparent_48%),linear-gradient(0deg,rgba(255,255,255,.035)_1px,transparent_1px)] bg-[length:100%_100%,28px_28px]" />
      <div className="relative w-full">
        <AuthForm mode={mode} />
      </div>
    </main>
  );
}
