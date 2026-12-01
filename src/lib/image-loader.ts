const CLOUDINARY_HOST = "res.cloudinary.com";

/**
 * Custom next/image loader.
 * - Cloudinary URLs: inject f_auto,q_auto,c_limit,w_<width> so budget phones
 *   never download desktop-sized assets.
 * - Other URLs: pass through unchanged (SVG avatars, gravatar, placeholders).
 */
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (!src) return src;

  // Local/static assets - let Next serve as-is.
  if (src.startsWith("/")) return src;

  try {
    const url = new URL(src);
    if (url.hostname === CLOUDINARY_HOST) {
      // Insert transforms after "/upload/" segment.
      // Preserve any existing transforms by appending ours.
      const q = quality ?? "auto";
      const transform = `f_auto,q_${q},c_limit,w_${width}`;
      if (url.pathname.includes("/upload/")) {
        url.pathname = url.pathname.replace("/upload/", `/upload/${transform}/`);
      }
      return url.toString();
    }
  } catch {
    // Fall through for malformed URLs.
  }

  return src;
}
