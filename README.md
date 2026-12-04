# Fetch cache reads the disk on every miss when `isrFlushToDisk` is false

Minimal reproduction, made from `npx create-next-app -e reproduction-template`, on `next@canary`.

`next.config.ts` sets `experimental.isrFlushToDisk: false`. The page runs 10 `fetch` calls in
parallel with `next: { revalidate: 60 }`. Their URLs change with `?v=`, so a new `?v=` misses the
in-memory fetch cache.

`trace-fs.cjs` is preloaded with `--require`. It logs each `fs.promises.readFile` under
`.next/cache/fetch-cache` that fails with ENOENT.

## Steps

```bash
npm install
npm run build
NODE_OPTIONS="--require ./trace-fs.cjs" npm start
```

In another terminal:

```bash
curl -s -o /dev/null "http://localhost:3000/?v=1"   # 10 ENOENT reads logged
curl -s -o /dev/null "http://localhost:3000/?v=1"   # 0 (memory cache hit)
curl -s -o /dev/null "http://localhost:3000/?v=2"   # 10 more ENOENT reads
ls .next/cache/fetch-cache                          # does not exist
```

## Where

`FileSystemCache.get` in `packages/next/src/server/lib/incremental-cache/file-system-cache.ts`
reads the file and stats it, and only then checks `if (!this.flushToDisk) return null` for
`FETCH` entries. `set()` already returns early when `!this.flushToDisk`.

Moving that check above the `readFile` call (for `FETCH` entries) gives 0 ENOENT reads with the
same steps.
