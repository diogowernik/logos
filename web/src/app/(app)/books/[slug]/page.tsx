import { ReadBook } from "@/components/books/ReadBook";
import { WorkBookScreen } from "@/components/books/WorkBookScreen";
import { locationUrl } from "@/navigation/location";
import { requireUser } from "@/server/auth";
import { loadBook, loadMarkdown } from "@/server/library";
import { routeLocation, type RouteQuery } from "@/server/location";
export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RouteQuery>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const route = routeLocation(`/books/${slug}`, query);
  const mode = route.mode;
  const user = await requireUser(locationUrl(route));
  const content = await loadBook(
    slug,
    typeof query.group === "string" ? query.group : undefined,
  );
  const location = {
    kind: "book",
    slug,
    group: content.group.id,
    mode,
  } as const;
  if (mode === "work")
    return (
      <WorkBookScreen
        location={location}
        projectId={content.project.id}
        initialContent={content}
      />
    );
  const { markdown } = await loadMarkdown(content.group.id);
  return (
    <ReadBook
      project={content.project}
      group={content.group}
      groups={content.groups}
      texts={content.texts.map(({ id, title, position, parent }) => ({
        id,
        title,
        position,
        parent,
      }))}
      markdown={markdown}
      userId={user.id}
    />
  );
}
