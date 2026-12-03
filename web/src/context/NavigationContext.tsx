"use client";
import { UnsavedChangesDialog } from "@/components/app/UnsavedChangesDialog";
import { useNavigationState } from "@/hooks/navigation/useNavigationState";
import type { AppLocation } from "@/navigation/location";
import { createContext, useContext, useEffect, type ReactNode } from "react";
type State = ReturnType<typeof useNavigationState>;
const NavigationContext = createContext<State | null>(null);
export function NavigationProvider({ children }: { children: ReactNode }) {
  const state = useNavigationState();
  return (
    <NavigationContext.Provider value={state}>
      {children}
      <UnsavedChangesDialog state={state} />
    </NavigationContext.Provider>
  );
}
export function useNavigation() {
  const state = useContext(NavigationContext);
  if (!state) throw new Error("NavigationProvider ausente.");
  return state;
}
export function useLocation(location: AppLocation) {
  const { publish } = useNavigation();
  const key = JSON.stringify(location);
  useEffect(() => {
    publish(JSON.parse(key), true);
  }, [key, publish]);
}
