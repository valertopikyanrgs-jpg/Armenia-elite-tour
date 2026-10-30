import { readContent } from "@/lib/content-server";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await readContent();
  return Response.json(content);
}
