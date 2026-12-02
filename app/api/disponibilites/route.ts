import { NextResponse } from "next/server";
import { isOpenDay, SLOTS } from "@/lib/booking";
import { calendarConfigured, slotsFor, slotsRange } from "@/lib/calendar";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!calendarConfigured()) return NextResponse.json({ error: "calendar_not_configured" }, { status: 503 });

  const { searchParams } = new URL(req.url);

  // Mode plage : ?from=YYYY-MM-DD&days=42&minutes=60
  const from = searchParams.get("from");
  if (from) {
    const days = Number(searchParams.get("days") ?? 42);
    const mins = Number(searchParams.get("minutes"));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !Number.isInteger(days) || days < 1 || days > 60 || !Number.isInteger(mins) || mins < 20 || mins > 180) {
      return NextResponse.json({ error: "bad_request" }, { status: 400 });
    }
    try {
      return NextResponse.json({ days: await slotsRange(from, days, mins, "domicile") });
    } catch (e) {
      console.error("[disponibilites:range]", e);
      return NextResponse.json({ error: "calendar_error" }, { status: 502 });
    }
  }

  const date = searchParams.get("date") ?? "";
  const minutes = Number(searchParams.get("minutes"));
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m || !Number.isInteger(minutes) || minutes < 20 || minutes > 180) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (!isOpenDay(y, mo, d)) return NextResponse.json({ slots: SLOTS.map((time) => ({ time, libre: false })) });

  try {
    return NextResponse.json({ slots: await slotsFor(date, minutes) });
  } catch (e) {
    console.error("[disponibilites]", e);
    return NextResponse.json({ error: "calendar_error" }, { status: 502 });
  }
}
