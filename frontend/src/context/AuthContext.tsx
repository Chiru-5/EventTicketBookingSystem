import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { login as loginRequest } from "../services/auth.service";
import {
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  isTokenExpired,
  setStoredAuth,
} from "../services/tokenStorage";
import type { LoginCredentials, User } from "../types";

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loginUser: (credentials: LoginCredentials) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readInitialAuth(): { token: string | null; user: User | null } {
  const storedToken = getStoredToken();
  const storedUser = getStoredUser();

  if (!storedToken || !storedUser || isTokenExpired(storedToken)) {
    clearStoredAuth();
    return { token: null, user: null };
  }

  return { token: storedToken, user: storedUser };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<{ token: string | null; user: User | null }>(
    readInitialAuth
  );

  const logout = useCallback(() => {
    clearStoredAuth();
    setAuth({ token: null, user: null });
  }, []);

  const loginUser = useCallback(async (credentials: LoginCredentials) => {
    const response = await loginRequest(credentials);
    const { token, user } = response.data;
    setStoredAuth(token, user);
    setAuth({ token, user });
    return user;
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: auth.user,
      token: auth.token,
      isAuthenticated: Boolean(auth.token && auth.user),
      isAdmin: auth.user?.role === "ADMIN",
      loginUser,
      logout,
    }),
    [auth.token, auth.user, loginUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
