import { connection } from "next/server";

const FETCHES = 10;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ v?: string }>;
}) {
  await connection();
  const { v = "1" } = await searchParams;
  const port = process.env.PORT ?? "3000";

  // Ten cacheable fetches in parallel. Each URL is new on the first visit for
  // a given ?v=, so each one misses the in-memory fetch cache.
  const items = await Promise.all(
    Array.from({ length: FETCHES }, (_, i) =>
      fetch(`http://localhost:${port}/api/item/${v}-${i}`, {
        next: { revalidate: 60 },
      }).then((res) => res.json()),
    ),
  );

  return <pre>{JSON.stringify(items)}</pre>;
}
