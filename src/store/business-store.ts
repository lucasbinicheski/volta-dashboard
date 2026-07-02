"use client";

import { useSyncExternalStore } from "react";

const storageKey = "voltacliente.activeBusinessId";
const listeners = new Set<() => void>();

let activeBusinessId: number | null = null;
let hydrated = false;

const readStoredBusinessId = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const stored = window.localStorage.getItem(storageKey);
  const value = stored ? Number(stored) : null;

  return Number.isFinite(value) && value ? value : null;
};

const hydrate = () => {
  if (!hydrated) {
    activeBusinessId = readStoredBusinessId();
    hydrated = true;
  }
};

const emit = () => {
  listeners.forEach((listener) => listener());
};

export const getActiveBusinessId = () => {
  hydrate();
  return activeBusinessId;
};

export const setActiveBusinessId = (businessId: number | null) => {
  activeBusinessId = businessId;
  hydrated = true;

  if (typeof window !== "undefined") {
    if (businessId) {
      window.localStorage.setItem(storageKey, String(businessId));
    } else {
      window.localStorage.removeItem(storageKey);
    }
  }

  emit();
};

export const useActiveBusinessId = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getActiveBusinessId,
    () => null,
  );
