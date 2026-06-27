import axios from "axios";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/client.js";

const API_URL = import.meta.env.VITE_API_URL;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("connectly_token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));

  const setSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem("connectly_token", nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem("connectly_token");
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let alive = true;
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then(({ data }) => alive && setUser(data.user))
      .catch(() => alive && clearSession())
      .finally(() => alive && setLoading(false));

    return () => {
      alive = false;
    };
  }, [token, clearSession]);

  const login = async (email, password) => {
    const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });
    setSession(data.token, data.user);
  };

  const register = async (form) => {
    const { data } = await api.post("/auth/register", form);
    setSession(data.token, data.user);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      clearSession();
    }
  };

  const updateUser = (nextUser) => setUser(nextUser);

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout, updateUser, clearSession }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
