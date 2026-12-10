import { useMemo, useState } from "react";
import { AuthContext } from "./AuthContext";
import { clearAuth, getToken, getUser, saveAuth } from "../utils/auth";

function AuthProvider({ children }) {
  // The function form runs once, on first load: this is why a refresh keeps you logged in
  const [token, setToken] = useState(() => getToken());
  const [user, setUser] = useState(() => getUser());

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      login(newToken, newUser) {
        saveAuth(newToken, newUser);
        setToken(newToken);
        setUser(newUser);
      },
      logout() {
        clearAuth();
        setToken(null);
        setUser(null);
      },
    }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;