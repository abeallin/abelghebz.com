// next/image loader for the static site (decision 0019). There is no image server: every image in
// public/ is resized at build by scripts/build-images.mjs to /_img/<path>.<width>.webp, so this only
// names the file. `next dev` has no /_img, so it serves the original.
export default function imageLoader({ src, width }) {
  if (process.env.NODE_ENV === "development" || !src.startsWith("/")) return src;
  const [pathname, query] = src.split("?");
  const dot = pathname.lastIndexOf(".");
  const base = dot > pathname.lastIndexOf("/") ? pathname.slice(0, dot) : pathname;
  return `/_img${base}.${width}.webp${query ? `?${query}` : ""}`;
}
