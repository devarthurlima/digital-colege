import { useState, useMemo, useEffect } from "react";
import { AuthContext } from "./useAuth";
import { loginUser, registerUser } from "../services/api";

const AUTH_STORAGE_KEY = "digital-store:auth";

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && parsed.email ? parsed : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignora erro de quota ou modo privado
    }
  }, [user]);

  const login = async ({ email, password }) => {
    const result = await loginUser({ email, password });
    setUser(result.user);
    return result;
  };

  const register = async ({
    firstname,
    surname,
    email,
    password,
    confirmPassword,
  }) => {
    const result = await registerUser({
      firstname,
      surname,
      email,
      password,
      confirmPassword,
    });
    setUser(result.user);
    return result;
  };

  const logout = () => {
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
