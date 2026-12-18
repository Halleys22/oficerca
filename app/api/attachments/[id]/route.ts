import { readFile } from "node:fs/promises";
import path from "node:path";
import { one, remoteDatabaseEnabled } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { accessibleRequest } from "@/lib/queries";
import { assert } from "@/lib/errors";
import { apiError } from "@/lib/http";
import { uploadsDirectory } from "@/lib/files";
export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const id = (await params).id;
    const file = await one<{ request_id: string; storage_name: string }>(
      "SELECT request_id,storage_name FROM attachments WHERE id=?",
      id,
    );
    assert(file, "Archivo no encontrado.", 404);
    await accessibleRequest(user, file.request_id);
    assert(/^[a-f0-9-]+\.webp$/.test(file.storage_name), "Archivo no válido.", 404);
    const payload = remoteDatabaseEnabled()
      ? await one<{ bytes: ArrayBuffer | Uint8Array }>(
          "SELECT bytes FROM attachment_payloads WHERE attachment_id=?",
          id,
        )
      : { bytes: await readFile(path.join(uploadsDirectory(), file.storage_name)) };
    assert(payload, "Archivo no encontrado.", 404);
    const buffer = new Uint8Array(payload.bytes);
    return new Response(buffer, {
      headers: {
        "Content-Type": "image/webp",
        "Content-Disposition": "inline",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    return apiError(e);
  }
}
