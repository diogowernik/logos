import { requireUser } from "@/server/auth";
import { readText } from "@/features/read/server";
import { readTextPath } from "@/features/read/paths";
import { ReadText } from "@/features/read/ReadText";

export default async function ReadTextPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const user = await requireUser(readTextPath(slug, Number(id)));
  const content = await readText(slug, id);
  return <ReadText key={content.text.id} project={content.project} text={content.text} group={content.group}
    texts={content.texts.map(({ id, title, position, parent }) => ({ id, title, position, parent }))} userId={user.id} />;
}
