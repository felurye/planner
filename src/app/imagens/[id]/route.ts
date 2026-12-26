import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(_: Request, { params }: RouteContext<"/imagens/[id]">) {
  const user = await getUser();
  if (!user) return new Response(null, { status: 401 });
  const row = db.prepare("SELECT data FROM images WHERE id = ? AND user_id = ?").get((await params).id, user.id) as
    | { data: Uint8Array<ArrayBuffer> }
    | undefined;
  if (!row) return new Response(null, { status: 404 });
  return new Response(row.data, {
    headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=86400" },
  });
}
