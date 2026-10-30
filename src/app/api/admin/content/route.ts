import { admin } from "@/components/admin/labels";
import { isReadOnlyFs, writeContent } from "@/lib/content-server";
import type { SiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => null)) as SiteContent | null;
  if (!body?.dictionaries || !Array.isArray(body.tours) || !Array.isArray(body.hotels) || !Array.isArray(body.transfers)) {
    return Response.json({ error: "Invalid content" }, { status: 400 });
  }
  try {
    const saved = await writeContent(body);
    return Response.json(saved);
  } catch (error) {
    if (isReadOnlyFs(error)) {
      return Response.json({ error: admin.readOnly }, { status: 503 });
    }
    throw error;
  }
}
