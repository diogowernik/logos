import { apiRequest } from "./client";
export const authApi = {
  login: (username: string, password: string) =>
    apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  logout: () => apiRequest("/api/auth/logout", { method: "POST" }),
};
