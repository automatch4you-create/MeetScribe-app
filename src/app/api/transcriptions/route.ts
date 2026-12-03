import { NextRequest } from "next/server";
import { listTranscriptions } from "@/lib/service";

export const runtime = "nodejs";

const DEFAULT_LIMIT = 4;
const MAX_LIMIT = 200;

export async function GET(request: NextRequest) {
  try {
    const raw = Number(request.nextUrl.searchParams.get("limit"));
    const limit =
      Number.isInteger(raw) && raw > 0
        ? Math.min(raw, MAX_LIMIT)
        : DEFAULT_LIMIT;
    const { items, hasMore } = await listTranscriptions(limit);
    return Response.json({ items, hasMore });
  } catch (err) {
    const message = err instanceof Error ? err.message : "שגיאה לא ידועה";
    console.error("[/api/transcriptions]", err);
    return Response.json({ error: message }, { status: 500 });
  }
}
