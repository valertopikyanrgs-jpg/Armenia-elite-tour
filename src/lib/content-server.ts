import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { buildSeed, normalizeContent, type SiteContent } from "@/lib/site-content";

const FILE = path.join(process.cwd(), "data", "site-content.json");

export function isReadOnlyFs(error: unknown) {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  return code === "EROFS" || code === "EPERM" || code === "EACCES";
}

export async function readContent(): Promise<SiteContent> {
  try {
    const raw = await readFile(FILE, "utf8");
    return normalizeContent(JSON.parse(raw) as SiteContent);
  } catch {
    const seed = buildSeed();
    try {
      await writeContent(seed);
    } catch {
      // Read-only hosts such as Vercel still render the bundled content.
    }
    return seed;
  }
}

export async function writeContent(content: SiteContent) {
  const next = normalizeContent(content);
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify(next, null, 2), "utf8");
  return next;
}
