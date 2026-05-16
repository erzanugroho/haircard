import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { resolve, sep } from "path";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: storagePath } = await params;
  const storageRoot = resolve(process.cwd(), ".storage");
  const filePath = resolve(storageRoot, ...storagePath);

  if (filePath !== storageRoot && !filePath.startsWith(storageRoot + sep)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  try {
    const buffer = await readFile(filePath);
    const ext = storagePath[storagePath.length - 1]?.split(".").pop() || "";
    const contentType =
      ext === "pdf" ? "application/pdf" :
      ext === "jpg" || ext === "jpeg" ? "image/jpeg" :
      ext === "png" ? "image/png" :
      ext === "webp" ? "image/webp" :
      "application/octet-stream";

    return new NextResponse(buffer, {
      headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=31536000" },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
