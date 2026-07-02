import type { z } from "zod";
import type {
  authMeSchema,
  authSessionSchema,
  loginSchema,
  registerSchema,
  userSchema,
} from "@/lib/api/schemas";

export type User = z.output<typeof userSchema>;
export type AuthSession = z.output<typeof authSessionSchema>;
export type AuthMe = z.output<typeof authMeSchema>;
export type LoginInput = z.output<typeof loginSchema>;
export type RegisterInput = z.output<typeof registerSchema>;
