import { useSyncExternalStore } from "react";
import type { AuthSession } from "@/features/auth/types";

const storageKey = "voltacliente.authSession";
const listeners = new Set<() => void>();

let session: AuthSession | null = null;
let hydrated = false;

const readStoredSession = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const stored = window.localStorage.getItem(storageKey);

  if (!stored) {
    return null;
  }

  try {
    const parsed = JSON.parse(stored) as AuthSession;
    return parsed?.accessToken ? parsed : null;
  } catch {
    window.localStorage.removeItem(storageKey);
    return null;
  }
};

const hydrate = () => {
  if (!hydrated) {
    session = readStoredSession();
    hydrated = true;
  }
};

const emit = () => {
  listeners.forEach((listener) => listener());
};

export const getAuthSession = () => {
  hydrate();
  return session;
};

export const getAccessToken = () => getAuthSession()?.accessToken;

export const setAuthSession = (nextSession: AuthSession | null) => {
  session = nextSession;
  hydrated = true;

  if (typeof window !== "undefined") {
    if (nextSession) {
      window.localStorage.setItem(storageKey, JSON.stringify(nextSession));
    } else {
      window.localStorage.removeItem(storageKey);
    }
  }

  emit();
};

export const clearAuthSession = () => setAuthSession(null);

export const useAuthSession = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getAuthSession,
    () => null,
  );
