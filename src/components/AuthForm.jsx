import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthForm({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isRegister) {
        await register(form);
      } else {
        await login(form.email, form.password);
      }
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || "Unable to continue");
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={submit}
      className="w-full max-w-md rounded-lg border border-white/10 bg-panel/85 p-6 shadow-2xl backdrop-blur"
    >
      <div className="mb-8 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary text-gold">
          <MessageCircle />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Connectly</h1>
          <p className="text-sm text-textSoft">{isRegister ? "Create your real-time chat account" : "Welcome back to your chats"}</p>
        </div>
      </div>

      <div className="space-y-4">
        {isRegister && (
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-textSoft">Username</span>
            <input
              className="w-full rounded-md border border-white/10 bg-field px-4 py-3 outline-none ring-gold/40 focus:ring-2"
              value={form.username}
              onChange={(event) => setForm((prev) => ({ ...prev, username: event.target.value }))}
              required
              minLength={3}
            />
          </label>
        )}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-textSoft">Email</span>
          <input
            type="email"
            className="w-full rounded-md border border-white/10 bg-field px-4 py-3 outline-none ring-gold/40 focus:ring-2"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            required
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-textSoft">Password</span>
          <input
            type="password"
            className="w-full rounded-md border border-white/10 bg-field px-4 py-3 outline-none ring-gold/40 focus:ring-2"
            value={form.password}
            onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
            required
            minLength={6}
          />
        </label>
      </div>

      {error && <p className="mt-4 rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-red-100">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="mt-6 w-full rounded-md bg-primary px-4 py-3 font-semibold text-white transition hover:bg-primary/85 disabled:opacity-60"
      >
        {busy ? "Working..." : isRegister ? "Create account" : "Log in"}
      </button>

      <p className="mt-5 text-center text-sm text-textSoft">
        {isRegister ? "Already connected?" : "New to Connectly?"}{" "}
        <Link className="font-semibold text-gold" to={isRegister ? "/login" : "/register"}>
          {isRegister ? "Log in" : "Register"}
        </Link>
      </p>
    </motion.form>
  );
}
