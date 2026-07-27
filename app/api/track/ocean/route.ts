/**
 * POST /api/track/ocean
 * Body:    { blNumber: string }
 * Returns: OceanTrackingResponse
 *
 * To connect a real carrier API:
 *   Add OCEAN_API_URL and OCEAN_API_KEY in Vercel env vars,
 *   then uncomment the REAL API CALL block below and implement mapOceanResponse().
 */

import { NextRequest, NextResponse } from "next/server";
import { getMockOcean } from "@/lib/mockData";

/** B/L number: alphanumeric, hyphens, spaces only, max 30 chars */
const BL_PATTERN = /^[A-Za-z0-9\-\s]{1,30}$/;

export async function POST(req: NextRequest) {
  let blNumber: string;
  try {
    const body = await req.json();
    const raw = (body.blNumber ?? "").trim();

    if (!BL_PATTERN.test(raw)) {
      return NextResponse.json({ message: "Invalid B/L number format." }, { status: 400 });
    }

    blNumber = raw.toUpperCase();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  if (!blNumber) {
    return NextResponse.json({ message: "blNumber is required." }, { status: 400 });
  }

  // --- REAL API CALL (uncomment when ready) ---
  // const OCEAN_API_URL = process.env.OCEAN_API_URL ?? "";
  // const OCEAN_API_KEY = process.env.OCEAN_API_KEY ?? "";
  // if (OCEAN_API_URL && OCEAN_API_KEY) {
  //   const res = await fetch(`${OCEAN_API_URL}?bl=${encodeURIComponent(blNumber)}`, {
  //     headers: { Authorization: `Bearer ${OCEAN_API_KEY}` },
  //   });
  //   if (!res.ok) {
  //     const err = await res.json().catch(() => ({}));
  //     return NextResponse.json({ message: err.message ?? "Carrier API error." }, { status: res.status });
  //   }
  //   return NextResponse.json(mapOceanResponse(await res.json()));
  // }

  console.warn("[/api/track/ocean] OCEAN_API_KEY not set -- returning mock data.");
  return NextResponse.json(getMockOcean(blNumber));
}
