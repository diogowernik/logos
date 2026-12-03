import { PwaLaunch } from "@/components/pwa/PwaLaunch";
import { requireUser } from "@/server/auth";

export default async function PwaPage() {
  const user = await requireUser("/pwa");
  return <PwaLaunch userId={user.id} />;
}
