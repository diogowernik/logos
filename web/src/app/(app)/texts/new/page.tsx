import { AppFrame } from "@/components/app/AppFrame";
import { OpenText } from "@/components/texts/OpenText";
import { locationUrl } from "@/navigation/location";
import { requireUser } from "@/server/auth";
import { routeLocation, type RouteQuery } from "@/server/location";
export default async function NewTextPage({
  searchParams,
}: {
  searchParams: Promise<RouteQuery>;
}) {
  const location = routeLocation("/texts/new", await searchParams);
  await requireUser(locationUrl(location));
  return (
    <AppFrame location={{ kind: "new", mode: "work" }}>
      <OpenText />
    </AppFrame>
  );
}
