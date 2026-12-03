import { ReadLibrary } from "@/components/library/ReadLibrary";
import { WorkLibraryScreen } from "@/components/library/WorkLibraryScreen";
import { locationUrl } from "@/navigation/location";
import { requireUser } from "@/server/auth";
import { loadLibrary } from "@/server/library";
import { routeLocation, type RouteQuery } from "@/server/location";
export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>;
}) {
  const query = await searchParams;
  const location = routeLocation("/", query);
  const work = location.mode === "work";
  const user = await requireUser(locationUrl(location));
  if (work)
    return (
      <WorkLibraryScreen
        createKind={
          query.create === "project" || query.create === "collection"
            ? query.create
            : null
        }
        autofocus={query.search === "1"}
      />
    );
  return <ReadLibrary {...await loadLibrary()} userId={user.id} />;
}
