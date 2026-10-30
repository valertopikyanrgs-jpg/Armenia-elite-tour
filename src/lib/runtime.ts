import { buildSeed, type SiteContent } from "@/lib/site-content";

let current: SiteContent = buildSeed();

export function getRuntime() {
  return current;
}

export function setRuntime(next: SiteContent) {
  current = next;
}
