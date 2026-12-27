import { useRouterState } from "@tanstack/react-router";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";

import type { RegisterFormValues } from "./schemas";

type AuthFormDraftContextValue = {
  clearRegisterDraft: () => void;
  readRegisterDraft: () => RegisterFormValues | null;
  writeRegisterDraft: (values: RegisterFormValues) => void;
};

const AuthFormDraftContext = createContext<AuthFormDraftContextValue | null>(null);
const registerRoutePattern = /^\/(?:en|bn)\/auth\/register\/?$/;

export function AuthFormDraftProvider({ children }: { children: React.ReactNode }) {
  const registerDraft = useRef<RegisterFormValues | null>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const clearRegisterDraft = useCallback(() => {
    registerDraft.current = null;
  }, []);
  const readRegisterDraft = useCallback(() => {
    return registerDraft.current ? { ...registerDraft.current } : null;
  }, []);
  const writeRegisterDraft = useCallback((values: RegisterFormValues) => {
    registerDraft.current = { ...values };
  }, []);

  useEffect(() => {
    if (!registerRoutePattern.test(pathname)) {
      clearRegisterDraft();
    }
  }, [clearRegisterDraft, pathname]);

  const value = useMemo(
    () => ({ clearRegisterDraft, readRegisterDraft, writeRegisterDraft }),
    [clearRegisterDraft, readRegisterDraft, writeRegisterDraft],
  );

  return <AuthFormDraftContext.Provider value={value}>{children}</AuthFormDraftContext.Provider>;
}

export function useAuthFormDraft() {
  const context = useContext(AuthFormDraftContext);

  if (!context) {
    throw new Error("useAuthFormDraft must be used within an AuthFormDraftProvider.");
  }

  return context;
}
