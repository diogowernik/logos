import { LoginForm } from "@/components/app/LoginForm";
import { loginDestination } from "@/navigation/location";
import { fetchCurrentUser } from "@/server/django";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import { redirect } from "next/navigation";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const destination = loginDestination((await searchParams).next);
  if (await fetchCurrentUser()) redirect(destination);
  return (
    <Box
      component="main"
      sx={{ minHeight: "100dvh", display: "grid", placeItems: "center", p: 2 }}
    >
      <Card component="section" sx={{ width: "100%", maxWidth: 380 }}>
        <CardHeader
          title="books"
          slotProps={{ title: { component: "h1", variant: "h6" } }}
        />
        <CardContent>
          <LoginForm destination={destination} />
        </CardContent>
      </Card>
    </Box>
  );
}
