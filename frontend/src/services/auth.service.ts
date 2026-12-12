
import api from "./api";

// Data sent to the backend during login.
interface LoginCredentials {
  email: string;
  password: string;
}

// User information returned by the backend.
interface User {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
}

// Expected successful login response.
interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

// Send login credentials to the backend.
export const login = async (
  credentials: LoginCredentials
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
};
