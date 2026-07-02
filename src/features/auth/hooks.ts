"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/api/queryKeys";
import { getMe, login, register } from "./api";
import type { LoginInput, RegisterInput } from "./types";

export const useLogin = () =>
  useMutation({
    mutationKey: ["auth", "login"],
    mutationFn: (body: LoginInput) => login(body),
  });

export const useRegister = () =>
  useMutation({
    mutationKey: ["auth", "register"],
    mutationFn: (body: RegisterInput) => register(body),
  });

export const useMe = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: getMe,
    enabled,
    retry: false,
  });
