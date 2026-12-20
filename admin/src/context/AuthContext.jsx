// src/context/AuthContext.jsx
import axios from "axios";
import { createContext, useContext, useState, useEffect, useCallback } from "react";


const AuthContext = createContext(null);

// Keep this in sync with backend ROLE_PERMISSIONS
const ROLE_PERMISSIONS = {
  admin: ["read", "write", "delete", "manage_users"],
  manager: ["read", "write"],
  user: ["read"],
};



export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;
  // On app load: ask the server who we are (cookie is sent automatically)
  const fetchMe = useCallback(async () => {
    try {
   const { data } = await axios.get(
  `${BACKEND_URL}/api/users/me`,
  {
    withCredentials: true
  }
);
      if (data.success) setUser(data.data);
      else setUser(null);
    } catch {
      // 401 = not logged in — that's fine, not an error
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const hasPermission = useCallback(
    (permission) => {
      if (!user) return false;
      // Prefer server-provided permissions if present
      const perms = user.permissions ?? ROLE_PERMISSIONS[user.role] ?? [];
      return perms.includes(permission);
    },
    [user]
  );

  // Called after successful POST /auth/login.
  // We DON'T store a token — the cookie is already set by the server.
  const login = useCallback((userData) => {
    setUser(userData);
  }, []);

  const logout = useCallback(async () => {
    try {
      await axios.post(`${BACKEND_URL}/api/users/logout`); // clears the httpOnly cookie server-side
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, hasPermission, login, logout, fetchMe }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};