import type { ReactNode } from "react";
import { currentUser } from "@/server/auth";
import { ReadShell } from "@/features/read/ReadShell";

export default async function ReadLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  // Each page guards its own destination before loading private data.
  if (!user) return children;
  return <ReadShell userId={user.id}>{children}</ReadShell>;
}
