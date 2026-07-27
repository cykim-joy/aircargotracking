/**
 * POST /api/track/air
 * Body:    { awbNumber: string }
 * Returns: AirTrackingResponse
 *
 * Priority:
 *  1. 17track API  (SEVENTEEN_TRACK_API_KEY set)
 *  2. Airline-specific scraping
 *     - Air India (098): api.airindia.com JSON API (kvtoken)
 *     - Asiana (988/526): cargo.flyasiana.com
 *  3. Mock data (airline info always included)
 */

import { NextRequest, NextResponse } from "next/server";
import { getMockAir } from "@/lib/mockData";
import { lookupAirline, buildTrackingUrl, buildFR24Url } from "@/lib/awbPrefixes";
import {
  trackRealTime,
  extractEvents,
  mapPackageStatus,
} from "@/lib/17track";
import type { AirTrackingResponse, AirlineIdentified, AirStatus } from "@/lib/types";

// --- Input validation ---

/** AWB format: digits only must be 11 chars (3 prefix + 8 serial) */
function isValidAwb(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 11;
}

/** Allow only digits, hyphens, spaces */
const AWB_PATTERN = /^[\d\s-]+$/;

/** "180-12345678" => { prefix: "180", serial: "12345678" } */
function splitAwb(awbNumber: string) {
  const clean = awbNumber.replace(/\D/g, "");
  return { prefix: clean.substring(0, 3), serial: clean.substring(3) };
}

// --- 17track mapper (air) ---

function mapSevenTrackAirResponse(
  result: Awaited<ReturnType<typeof trackRealTime>>,
  awbNumber: string
): AirTrackingResponse | null {
  if (!result?.track_info) return null;

  const ti = result.track_info;
  const events = extractEvents(result);
  const { status, label } = mapPackageStatus(ti.package_status);

  const shipper = ti.shipping_info?.shipper_address;
  const recipient = ti.shipping_info?.recipient_address;

  let flightNumber = "";
  for (const ev of events) {
    const m =
      ev.description.match(/\bON\s+([A-Z]{2}\d{3,4})\//i) ||
      ev.description.match(/flight\s+([A-Z]{2}\d{3,4})/i);
    if (m) { flightNumber = m[1]; break; }
  }

  return {
    mode: "air",
    awbNumber,
    airlineName: "",
    flightNumber,
    status: status as AirStatus,
    statusLabel: label,
    originCode: shipper?.city ?? "",
    originName: [shipper?.city, shipper?.country].filter(Boolean).join(", "),
    destCode: recipient?.city ?? "",
    destName: [recipient?.city, recipient?.country].filter(Boolean).join(", "),
    etd: null,
    eta: null,
    atd: null,
    ata: null,
    pieces: 0,
    weightKg: 0,
    chargeableWeightKg: 0,
    currentLocation: ti.latest_event_info?.split(",")[0] ?? "",
    lastUpdated: new Date().toISOString(),
    events: events.map((e) => ({
      timestamp: e.time_iso ?? e.time_utc ?? "",
      location: e.location ?? "",
      description: e.description ?? "",
    })),
    isMockData: false,
  };
}

// --- Air India (098) direct API ---

async function fetchAirIndiaKey(): Promise<string | null> {
  try {
    const res = await fetch("https://api.airindia.com/kvtoken/token-key", {
      headers: {
        Accept: "application/json, text/plain, */*",
        Origin: "https://cargo.airindia.com",
        Referer: "https://cargo.airindia.com/",
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const text = await res.text();
    try {
      const json = JSON.parse(text);
      return json.value ?? json.key ?? json.subscriptionKey ?? null;
    } catch {
      return text.trim() || null;
    }
  } catch {
    return null;
  }
}

async function tryAirIndia(awbNumber: string): Promise<AirTrackingResponse | null> {
  try {
    const { prefix, serial } = splitAwb(awbNumber);
    if (prefix !== "098") return null;

    const apimKey = await fetchAirIndiaKey();
    if (!apimKey) return null;

    const res = await fetch("https://api.airindia.com/cargo/v1/track", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "Ocp-Apim-Subscription-Key": apimKey,
        Origin: "https://cargo.airindia.com",
        Referer: "https://cargo.airindia.com/",
      },
      body: JSON.stringify({ airlineCode: prefix, airwayBillNumber: serial }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      console.warn(`[Air India] API returned ${res.status}`);
      return null;
    }

    const json = await res.json();
    return mapAirIndiaResponse(json, awbNumber);
  } catch (err) {
    console.warn("[Air India] scraping failed:", err);
    return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapAirIndiaResponse(json: any, awbNumber: string): AirTrackingResponse | null {
  try {
    const td = json.trackingData ?? json;
    const sa = td.shipmentAccepted ?? {};
    const origin = td.origin ?? {};
    const dest = td.destination ?? {};
    const transfers: { city: string; station: string }[] = td.transfers ?? [];

    const rawEvents: {
      description?: string; date?: string; time?: string;
    }[] = td.events ?? td.trackingEvents ?? [];

    const events = rawEvents.map((e) => ({
      timestamp: `${e.date ?? ""} ${e.time ?? ""}`.trim(),
      location: origin.station ?? "",
      description: String(e.description ?? ""),
    }));

    let flightNumber = "";
    for (const ev of events) {
      const m = ev.description.match(/\bON\s+([A-Z]{2}\d{3,4})\//i) ||
                ev.description.match(/\b([A-Z]{2}\d{3,4})\/\d{2}[A-Z]/i);
      if (m) { flightNumber = m[1]; break; }
    }

    const lastEvent = rawEvents[rawEvents.length - 1] ?? {};
    const currentStation =
      (lastEvent as { station?: string }).station ?? dest.station ?? "";

    const transferNames = transfers
      .map((t) => `${t.city ?? ""} (${t.station ?? ""})`)
      .join(", ");
    const destName = transferNames
      ? `via ${transferNames} -> ${dest.city ?? ""} (${dest.station ?? ""})`
      : `${dest.city ?? ""} (${dest.station ?? ""})`;

    return {
      mode: "air",
      awbNumber,
      airlineName: "Air India Cargo",
      flightNumber,
      status: events.length > 0 ? "IN_TRANSIT" : "BOOKED",
      statusLabel: "In Transit",
      originCode: origin.station ?? "",
      originName: `${origin.city ?? ""}, ${origin.country ?? ""}`,
      destCode: dest.station ?? "",
      destName,
      etd: null, eta: null, atd: null, ata: null,
      pieces: Number(sa.pieces ?? 0),
      weightKg: Number(sa.weight ?? 0),
      chargeableWeightKg: Number(sa.chargeableWeight ?? sa.weight ?? 0),
      currentLocation: currentStation,
      lastUpdated: new Date().toISOString(),
      events,
      isMockData: false,
    };
  } catch {
    return null;
  }
}

// --- Asiana (988 / 526) ---

async function tryAsiana(awbNumber: string): Promise<AirTrackingResponse | null> {
  try {
    const response = await fetch(
      `https://cargo.flyasiana.com/api/cargo/tracking?awbNo=${encodeURIComponent(awbNumber)}`,
      {
        headers: {
          Accept: "application/json",
          Referer: "https://cargo.flyasiana.com/m/en/public/tracking",
        },
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!response.ok) return null;
    const json = await response.json();
    if (!json?.data?.trackingList?.length) return null;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: any = json.data ?? {};
    const trackList = data.trackingList ?? [];
    const info = data.awbInfo ?? {};

    return {
      mode: "air",
      awbNumber,
      airlineName: "Asiana Cargo",
      flightNumber: String(info.flightNo ?? ""),
      status: "IN_TRANSIT",
      statusLabel: String(info.statusNm ?? "In Transit"),
      originCode: String(info.orgAirportCd ?? ""),
      originName: String(info.orgAirportNm ?? ""),
      destCode: String(info.dstAirportCd ?? ""),
      destName: String(info.dstAirportNm ?? ""),
      etd: String(info.etd ?? "") || null,
      eta: String(info.eta ?? "") || null,
      atd: String(info.atd ?? "") || null,
      ata: String(info.ata ?? "") || null,
      pieces: Number(info.pcs ?? 0),
      weightKg: Number(info.wgt ?? 0),
      chargeableWeightKg: Number(info.chgWgt ?? 0),
      currentLocation: String(info.curLocationNm ?? ""),
      lastUpdated: new Date().toISOString(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      events: trackList.map((e: any) => ({
        timestamp: String(e.eventDt ?? ""),
        location: String(e.locationNm ?? ""),
        description: String(e.eventNm ?? ""),
      })),
      isMockData: false,
    };
  } catch {
    return null;
  }
}

// --- Main handler ---

export async function POST(req: NextRequest) {
  try {
    // 1. Parse + validate input
    let rawAwb: string;
    try {
      const body = await req.json();
      rawAwb = (body.awbNumber ?? "").trim();
    } catch {
      return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
    }

    if (!rawAwb) {
      return NextResponse.json({ message: "awbNumber is required." }, { status: 400 });
    }

    if (!AWB_PATTERN.test(rawAwb)) {
      return NextResponse.json({ message: "Invalid AWB number format." }, { status: 400 });
    }

    if (!isValidAwb(rawAwb)) {
      return NextResponse.json(
        { message: "AWB number must be 11 digits (e.g. 180-12345678)." },
        { status: 400 }
      );
    }

    const awbNumber = rawAwb.replace(/\s/g, "").toUpperCase();
    const { prefix } = splitAwb(awbNumber);

    // 2. Identify airline
    const airlineInfo = lookupAirline(awbNumber);
    const airline: AirlineIdentified | undefined = airlineInfo
      ? {
          prefix: airlineInfo.prefix,
          iata: airlineInfo.iata,
          name: airlineInfo.name,
          nameKo: airlineInfo.nameKo,
          country: airlineInfo.country,
          trackingUrl: buildTrackingUrl(airlineInfo, awbNumber),
        }
      : undefined;

    // 3. Try 17track API
    let result: AirTrackingResponse | null = null;

    if (process.env.SEVENTEEN_TRACK_API_KEY) {
      try {
        const sevenResult = await trackRealTime(awbNumber.replace("-", ""));
        if (sevenResult) {
          result = mapSevenTrackAirResponse(sevenResult, awbNumber);
        }
      } catch (err) {
        console.warn("[/api/track/air] 17track error:", err);
      }
    }

    // 4. Airline-specific fallback
    if (!result) {
      try {
        if (prefix === "098") {
          result = await tryAirIndia(awbNumber);
        } else if (prefix === "988" || prefix === "526") {
          result = await tryAsiana(awbNumber);
        }
      } catch (err) {
        console.warn("[/api/track/air] airline API error:", err);
      }
    }

    // 5. Attach airline info + FR24 link
    if (result) {
      result.airline = airline;
      if (result.flightNumber) {
        result.flightRadar24Url = buildFR24Url(result.flightNumber);
      }
      return NextResponse.json(result);
    }
    // 6. Mock fallback
    console.warn(`[/api/track/air] No real data for prefix=${prefix} -- returning mock.`);
    const mock = getMockAir(awbNumber) as AirTrackingResponse;
    mock.airline = airline;
    mock.isMockData = true;
    if (mock.flightNumber) {
      mock.flightRadar24Url = buildFR24Url(mock.flightNumber);
    }
    return NextResponse.json(mock);

  } catch (err) {
    console.error("[/api/track/air] Unhandled error:", err);
    return NextResponse.json({ message: "Internal server error." }, { status: 500 });
  }
}

