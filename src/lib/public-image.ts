import fs from "node:fs";
import path from "node:path";

const EXTENSIONS = [".avif", ".webp", ".jpg", ".jpeg", ".png"];
const PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * Looks for `public/<base>.<ext>` and returns its URL, or null if no such file
 * exists. Lets a photo be dropped into `public/images/…` without a code change;
 * until then the caller shows its placeholder. Server-only.
 *
 * Temporary: once products live in the database, image URLs come from there.
 */
export function findPublicImage(base: string): string | null {
  for (const ext of EXTENSIONS) {
    if (fs.existsSync(path.join(PUBLIC_DIR, base + ext))) {
      return `/${base}${ext}`;
    }
  }
  return null;
}
