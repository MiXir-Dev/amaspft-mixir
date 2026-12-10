// Carousels show images at most ~520px wide, so they use small copies made by
// `npm run thumbs`. Full-size originals stay in use for the zoom viewer and
// structured data. Images without a copy fall back to the original.

const originals = import.meta.glob<string>(
  [
    "/src/assets/{payouts,pnl}/*.webp",
    "!**/lifetime.webp",
    "!**/list_pays.webp",
  ],
  { eager: true, import: "default" },
);

const thumbs = import.meta.glob<string>(
  "/src/assets/{payouts,pnl}/thumbs/*.webp",
  { eager: true, import: "default" },
);

const thumbByOriginal = new Map<string, string>();

for (const [path, url] of Object.entries(originals)) {
  const thumb = thumbs[path.replace(/\/([^/]+)$/, "/thumbs/$1")];
  if (thumb) thumbByOriginal.set(url, thumb);
}

/** The small carousel copy of an image, or the original if there is none. */
export function thumbnailFor(src: string) {
  return thumbByOriginal.get(src) ?? src;
}
