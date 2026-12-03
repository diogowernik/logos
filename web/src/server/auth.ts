import { loginDestination } from "@/navigation/location";
import { fetchCurrentUser } from "@/server/django";
import { redirect } from "next/navigation";
import { cache } from "react";
import "server-only";

export const currentUser = cache(fetchCurrentUser);

export async function requireUser(destination?: string) {
  const user = await currentUser();
  if (!user) {
    const target = loginDestination(destination);
    redirect(
      target === "/" ? "/login" : `/login?next=${encodeURIComponent(target)}`,
    );
  }
  return user;
}
