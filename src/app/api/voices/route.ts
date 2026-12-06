import { NextResponse } from "next/server";
import { createVoice, getVoices } from "@/lib/db-queries";

export async function GET() {
  try {
    const roll = await getVoices();
    return NextResponse.json(roll, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("GET /api/voices error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: unknown;
      country?: unknown;
      email?: unknown;
      phone?: unknown;
      note?: unknown;
    };
    const result = await createVoice(body);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result.data, { status: result.status });
  } catch (error) {
    console.error("POST /api/voices error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
