import { requireUser } from "@/server/auth";
import { readLibrary } from "@/features/read/server";
import { ReadLibrary } from "@/features/read/ReadLibrary";

export default async function ReadPage() {
  const user = await requireUser("/read");
  const library = await readLibrary();
  return <ReadLibrary {...library} userId={user.id} />;
}
