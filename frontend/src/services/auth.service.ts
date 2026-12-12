import api from "./api";
import type {
  ApiResponse,
  LoginCredentials,
  LoginData,
  RegisterCredentials,
  User,
} from "../types";

export const register = async (
  credentials: RegisterCredentials
): Promise<ApiResponse<User>> => {
  const response = await api.post<ApiResponse<User>>(
    "/auth/register",
    credentials
  );

  return response.data;
};

export const login = async (
  credentials: LoginCredentials
): Promise<ApiResponse<LoginData>> => {
  const response = await api.post<ApiResponse<LoginData>>(
    "/auth/login",
    credentials
  );

  return response.data;
};
