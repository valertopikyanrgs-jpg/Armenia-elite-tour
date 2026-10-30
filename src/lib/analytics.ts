export function trackLead(source: string) {
  if (typeof window === "undefined") return;
  const target = window as Window & {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  };
  target.dataLayer = target.dataLayer || [];
  target.dataLayer.push({ event: "generate_lead", lead_source: source });
  target.gtag?.("event", "generate_lead", { lead_source: source });
}
