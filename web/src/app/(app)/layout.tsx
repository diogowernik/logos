import { requireUser } from "@/server/auth";
import { LibraryShell } from "@/features/library/LibraryShell";

export default async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <LibraryShell userId={user.id}>{children}</LibraryShell>;
}
