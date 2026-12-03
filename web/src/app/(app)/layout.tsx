import { DraftProvider } from "@/context/DraftContext";
import { NavigationProvider } from "@/context/NavigationContext";
import { SessionProvider } from "@/context/SessionContext";
import { currentUser } from "@/server/auth";
import type { ReactNode } from "react";
export default async function AuthenticatedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await currentUser();
  if (!user) return children;
  return (
    <SessionProvider key={user.id} user={user}>
      <DraftProvider>
        <NavigationProvider>{children}</NavigationProvider>
      </DraftProvider>
    </SessionProvider>
  );
}
