import { WorkBookScreen } from "@/components/books/WorkBookScreen";
import { ReadText } from "@/components/texts/ReadText";
import { locationUrl } from "@/navigation/location";
import { requireUser } from "@/server/auth";
import { loadText } from "@/server/library";
import { routeLocation, type RouteQuery } from "@/server/location";
import { notFound } from "next/navigation";
export default async function TextPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<RouteQuery>;
}) {
  const { id } = await params;
  const route = routeLocation(`/texts/${id}`, await searchParams);
  const mode = route.mode;
  const user = await requireUser(locationUrl(route));
  const content = await loadText(id);
  if (content.project.is_inbox && mode === "read") notFound();
  const book = content.project.is_inbox
    ? undefined
    : { slug: content.project.slug, group: content.group.id };
  const location = { kind: "text", id: content.text.id, book, mode } as const;
  if (mode === "work")
    return (
      <WorkBookScreen
        location={location}
        projectId={content.project.id}
        textId={content.text.id}
        initialContent={{
          project: content.project,
          group: content.group,
          groups: content.groups,
          texts: content.texts,
        }}
      />
    );
  return (
    <ReadText
      project={content.project}
      text={content.text}
      group={content.group}
      texts={content.texts.map(({ id, title, position, parent }) => ({
        id,
        title,
        position,
        parent,
      }))}
      userId={user.id}
    />
  );
}
