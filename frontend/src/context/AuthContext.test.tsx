import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import "@testing-library/jest-dom/jest-globals";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider, useAuth } from "./AuthContext";
import { login } from "../services/auth.service";
import { setStoredAuth, getStoredToken } from "../services/tokenStorage";

jest.mock("../services/auth.service", () => ({
  login: jest.fn(),
  register: jest.fn(),
}));

function makeJwt(expOffsetSeconds: number): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = btoa(
    JSON.stringify({
      userId: "u1",
      role: "USER",
      exp: Math.floor(Date.now() / 1000) + expOffsetSeconds,
    })
  );
  return `${header}.${payload}.sig`;
}

function AuthConsumer() {
  const { user, token, isAuthenticated, isAdmin, loginUser, logout } = useAuth();

  return (
    <div>
      <div data-testid="authenticated">{String(isAuthenticated)}</div>
      <div data-testid="admin">{String(isAdmin)}</div>
      <div data-testid="user">{user ? user.name : "none"}</div>
      <div data-testid="token">{token ?? "none"}</div>
      <button
        type="button"
        onClick={() =>
          loginUser({ email: "alice@example.com", password: "password123" })
        }
      >
        Do Login
      </button>
      <button type="button" onClick={logout}>
        Do Logout
      </button>
    </div>
  );
}

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test("starts unauthenticated when storage is empty", () => {
    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
    expect(screen.getByTestId("user")).toHaveTextContent("none");
  });

  test("restores valid persisted session from localStorage", () => {
    const validToken = makeJwt(3600);
    setStoredAuth(validToken, {
      id: "u1",
      name: "Admin User",
      email: "admin@example.com",
      role: "ADMIN",
    });

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId("authenticated")).toHaveTextContent("true");
    expect(screen.getByTestId("admin")).toHaveTextContent("true");
    expect(screen.getByTestId("user")).toHaveTextContent("Admin User");
    expect(screen.getByTestId("token")).toHaveTextContent(validToken);
  });

  test("clears expired persisted token on mount", () => {
    const expiredToken = makeJwt(-60);
    setStoredAuth(expiredToken, {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
    expect(getStoredToken()).toBeNull();
  });

  test("loginUser stores token and user and updates auth state", async () => {
    const user = userEvent.setup();
    const validToken = makeJwt(3600);

    jest.mocked(login).mockResolvedValue({
      success: true,
      message: "Login successful",
      data: {
        token: validToken,
        user: {
          id: "u1",
          name: "Alice",
          email: "alice@example.com",
          role: "USER",
        },
      },
    });

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    await user.click(screen.getByRole("button", { name: "Do Login" }));

    expect(screen.getByTestId("authenticated")).toHaveTextContent("true");
    expect(screen.getByTestId("user")).toHaveTextContent("Alice");
    expect(getStoredToken()).toBe(validToken);
  });

  test("logout clears token, user, and auth state", async () => {
    const user = userEvent.setup();
    const validToken = makeJwt(3600);
    setStoredAuth(validToken, {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    await user.click(screen.getByRole("button", { name: "Do Logout" }));

    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
    expect(screen.getByTestId("user")).toHaveTextContent("none");
    expect(getStoredToken()).toBeNull();
  });

  test("clears auth state when auth:unauthorized event fires", () => {
    const validToken = makeJwt(3600);
    setStoredAuth(validToken, {
      id: "u1",
      name: "Alice",
      email: "alice@example.com",
      role: "USER",
    });

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId("authenticated")).toHaveTextContent("true");

    act(() => {
      window.dispatchEvent(new Event("auth:unauthorized"));
    });

    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
    expect(getStoredToken()).toBeNull();
  });
});
