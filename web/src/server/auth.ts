import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { fetchCurrentUser } from "./django";
import { loginDestination } from "@/features/read/paths";

export const currentUser = cache(fetchCurrentUser);

export async function requireUser(destination?: string) {
  const user = await currentUser();
  if (!user) {
    const target = loginDestination(destination);
    redirect(target === "/" ? "/login" : `/login?next=${target}`);
  }
  return user;
}
