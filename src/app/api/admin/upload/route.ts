import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { admin } from "@/components/admin/labels";
import { isReadOnlyFs } from "@/lib/content-server";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: admin.chooseImage }, { status: 400 });
  }
  const extension = TYPES[file.type];
  if (!extension) {
    return Response.json({ error: admin.badImageType }, { status: 400 });
  }
  if (file.size > 8_000_000) {
    return Response.json({ error: admin.imageTooLarge }, { status: 400 });
  }

  const name = `${crypto.randomUUID()}${extension}`;
  const directory = path.join(process.cwd(), "public", "uploads");
  try {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, name), Buffer.from(await file.arrayBuffer()));
  } catch (error) {
    if (isReadOnlyFs(error)) {
      return Response.json({ error: admin.readOnly }, { status: 503 });
    }
    throw error;
  }
  return Response.json({ url: `/uploads/${name}` });
}
