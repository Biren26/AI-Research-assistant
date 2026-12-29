import { apiClient } from "@/services/api-client";
import type { User } from "@/types";

export interface RegisterInput {
  full_name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export async function register(input: RegisterInput): Promise<User> {
  const { data } = await apiClient.post<User>("/auth/register", input);
  return data;
}

export async function login(input: LoginInput): Promise<User> {
  const { data } = await apiClient.post<User>("/auth/login", input);
  return data;
}

export async function logout(): Promise<void> {
  await apiClient.post("/auth/logout");
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await apiClient.get<User>("/auth/me");
  return data;
}
