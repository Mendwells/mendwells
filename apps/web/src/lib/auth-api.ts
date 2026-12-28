import { GetMeResponseSchema, type LoginBody, LoginResponseSchema } from "@mendwell/contracts";
import { apiRequest } from "./api-client";

export const login = (body: LoginBody) =>
  apiRequest("POST", "/auth/login", LoginResponseSchema, { body });

export const getMe = () => apiRequest("GET", "/auth/me", GetMeResponseSchema);

export const logout = () => apiRequest("POST", "/auth/logout", null);
