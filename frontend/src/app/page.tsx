import { Home } from "@/components/Home";
import { loadSite } from "@/lib/site";

export const revalidate = 60;

export default async function Page() {
  return <Home initial={await loadSite()} />;
}
