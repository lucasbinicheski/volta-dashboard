import { apiFetch } from "@/lib/api/client";
import {
  authMeSchema,
  authSessionSchema,
  loginSchema,
  registerSchema,
} from "@/lib/api/schemas";
import type { LoginInput, RegisterInput } from "./types";

export const login = (body: LoginInput) =>
  apiFetch("/auth/login", {
    method: "POST",
    body: loginSchema.parse(body),
    schema: authSessionSchema,
  });

export const register = (body: RegisterInput) =>
  apiFetch("/auth/register", {
    method: "POST",
    body: registerSchema.parse(body),
    schema: authSessionSchema,
  });

export const getMe = () =>
  apiFetch("/auth/me", {
    method: "GET",
    schema: authMeSchema,
  });
