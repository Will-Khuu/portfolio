import { Home } from "@/components/home";

// The view comes from ?view=, so there is no static shell worth prerendering.
export const instant = false;

export default async function Page({ searchParams }: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { view } = await searchParams;
  return <Home initialView={view === "work" ? "work" : "ask"} />;
}
