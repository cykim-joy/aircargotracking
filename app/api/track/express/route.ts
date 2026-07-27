/**
 * POST /api/track/express
 * Body:    { trackingNumber: string; carrier: "DHL" | "FEDEX" }
 * Returns: ExpressTrackingResponse
 *
 * Priority:
 *  1. 17track API  (SEVENTEEN_TRACK_API_KEY set)
 *  2. DHL official API  (DHL_API_KEY set)
 *  3. FedEx official API (FEDEX_CLIENT_ID + FEDEX_CLIENT_SECRET set)
 *  4. Mock data
 */

import { NextRequest, NextResponse } from "next/server";
import { getMockExpress } from "@/lib/mockData";
import {
  trackRealTime,
  extractEvents,
  mapPackageStatus,
  CARRIER_CODE,
} from "@/lib/17track";
import type { ExpressTrackingResponse, ExpressStatus } from "@/lib/types";

// --- Input validation ---

/** Tracking number: alphanumeric + hyphens only, max 50 chars */
const TRACKING_PATTERN = /^[A-Za-z0-9-]{1,50}$/;

const ALLOWED_CARRIERS = ["DHL", "FEDEX"] as const;

// --- 17track mapper (express) ---

function mapSevenTrackExpressResponse(
  result: Awaited<ReturnType<typeof trackRealTime>>,
  trackingNumber: string,
  carrier: "DHL" | "FEDEX"
): ExpressTrackingResponse | null {
  if (!result?.track_info) return null;

  const ti = result.track_info;
  const events = extractEvents(result);
  const { status, label } = mapPackageStatus(ti.package_status);

  const shipper = ti.shipping_info?.shipper_address;
  const recipient = ti.shipping_info?.recipient_address;

  return {
    mode: "express",
    trackingNumber,
    carrier,
    status: status as ExpressStatus,
    statusLabel: label,
    serviceType: "",
    originCity: shipper?.city ?? "",
    originCountry: shipper?.country ?? "",
    destCity: recipient?.city ?? "",
    destCountry: recipient?.country ?? "",
    estimatedDelivery: null,
    deliveredAt:
      status === "DELIVERED" ? (ti.latest_event_time ?? null) : null,
    weightKg: 0,
    pieces: 1,
    currentLocation: ti.latest_event_info?.split(",")[0] ?? "",
    lastUpdated: new Date().toISOString(),
    events: events.map((e) => ({
      timestamp: e.time_iso ?? e.time_utc ?? "",
      location: e.location ?? "",
      description: e.description ?? "",
    })),
  };
}

// --- DHL official API ---

async function tryDhl(trackingNumber: string): Promise<ExpressTrackingResponse | null> {
  const apiKey = process.env.DHL_API_KEY ?? "";
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://api-eu.dhl.com/track/shipments?trackingNumber=${encodeURIComponent(trackingNumber)}`,
      {
        headers: { "DHL-API-Key": apiKey },
        signal: AbortSignal.timeout(10000),
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    return mapDhlResponse(json, trackingNumber);
  } catch {
    return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDhlResponse(json: any, trackingNumber: string): ExpressTrackingResponse | null {
  try {
    const shipment = json?.shipments?.[0];
    if (!shipment) return null;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const events = (shipment.events ?? []).map((e: any) => ({
      timestamp: e.timestamp ?? "",
      location: [
        e.location?.address?.addressLocality,
        e.location?.address?.countryCode,
      ]
        .filter(Boolean)
        .join(", "),
      description: e.description ?? "",
      code: e.typeCode ?? "",
    }));

    // "Destination Service Area" from DHL API (e.g. "SAO PAULO NORTH")
    // falls back to addressLocality if serviceArea not present
    const destServiceArea: string =
      shipment.destination?.serviceArea?.[0]?.description ??
      shipment.destination?.address?.addressLocality ?? "";
    const destCountryCode: string =
      shipment.destination?.address?.countryCode ?? "";

    return {
      mode: "express",
      trackingNumber,
      carrier: "DHL",
      status: "IN_TRANSIT",
      statusLabel: shipment.status?.description ?? "In Transit",
      serviceType: shipment.service ?? "",
      originCity: shipment.origin?.address?.addressLocality ?? "",
      originCountry: shipment.origin?.address?.countryCode ?? "",
      destCity: destServiceArea,
      destCountry: destCountryCode,
      estimatedDelivery: shipment.estimatedTimeOfDelivery ?? null,
      deliveredAt: null,
      weightKg: shipment.totalWeight ?? 0,
      pieces: shipment.numberOfPieces ?? 1,
      currentLocation: events[0]?.location ?? "",
      lastUpdated: new Date().toISOString(),
      events,
    };
  } catch {
    return null;
  }
}

// --- FedEx official API ---

async function tryFedEx(trackingNumber: string): Promise<ExpressTrackingResponse | null> {
  const clientId = process.env.FEDEX_CLIENT_ID ?? "";
  const secret = process.env.FEDEX_CLIENT_SECRET ?? "";
  if (!clientId || !secret) return null;

  try {
    const tokenRes = await fetch("https://apis.fedex.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=client_credentials&client_id=${encodeURIComponent(clientId)}&client_secret=${encodeURIComponent(secret)}`,
      signal: AbortSignal.timeout(8000),
    });
    if (!tokenRes.ok) return null;
    const { access_token } = await tokenRes.json();

    const res = await fetch("https://apis.fedex.com/track/v1/trackingnumbers", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        trackingInfo: [{ trackingNumberInfo: { trackingNumber } }],
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return mapFedexResponse(json, trackingNumber);
  } catch {
    return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapFedexResponse(json: any, trackingNumber: string): ExpressTrackingResponse | null {
  try {
    const pkg = json?.output?.completeTrackResults?.[0]?.trackResults?.[0];
    if (!pkg) return null;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const events = (pkg.dateAndTimes ?? []).map((e: any) => ({
      timestamp: e.dateTime ?? "",
      location: "",
      description: e.type ?? "",
    }));

    return {
      mode: "express",
      trackingNumber,
      carrier: "FEDEX",
      status: "IN_TRANSIT",
      statusLabel: pkg.latestStatusDetail?.description ?? "In Transit",
      serviceType: pkg.serviceDetail?.description ?? "",
      originCity: "",
      originCountry: "",
      destCity: pkg.recipientInformation?.address?.city ?? "",
      destCountry: pkg.recipientInformation?.address?.countryCode ?? "",
      estimatedDelivery: null,
      deliveredAt: null,
      weightKg: 0,
      pieces: 1,
      currentLocation: pkg.latestStatusDetail?.scanLocation?.city ?? "",
      lastUpdated: new Date().toISOString(),
      events,
    };
  } catch {
    return null;
  }
}

// --- Main handler ---

export async function POST(req: NextRequest) {
  // 1. Parse + validate
  let trackingNumber: string;
  let carrier: "DHL" | "FEDEX";

  try {
    const body = await req.json();
    const rawNumber = (body.trackingNumber ?? "").trim();
    const rawCarrier = (body.carrier ?? "").trim().toUpperCase();

    if (!rawNumber || !TRACKING_PATTERN.test(rawNumber)) {
      return NextResponse.json({ message: "Invalid tracking number format." }, { status: 400 });
    }

    if (!ALLOWED_CARRIERS.includes(rawCarrier as "DHL" | "FEDEX")) {
      return NextResponse.json(
        { message: 'carrier must be "DHL" or "FEDEX".' },
        { status: 400 }
      );
    }

    trackingNumber = rawNumber.toUpperCase();
    carrier = rawCarrier as "DHL" | "FEDEX";
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  // 2. Try 17track
  if (process.env.SEVENTEEN_TRACK_API_KEY) {
    const carrierCode = CARRIER_CODE[carrier];
    const sevenResult = await trackRealTime(trackingNumber, carrierCode);
    if (sevenResult) {
      const mapped = mapSevenTrackExpressResponse(sevenResult, trackingNumber, carrier);
      if (mapped) return NextResponse.json(mapped);
    }
  }

  // 3. Official API fallback
  let result: ExpressTrackingResponse | null = null;
  if (carrier === "DHL") result = await tryDhl(trackingNumber);
  else if (carrier === "FEDEX") result = await tryFedEx(trackingNumber);

  if (result) return NextResponse.json(result);

  // 4. Mock
  console.warn(`[/api/track/express] ${carrier} -- no real data, returning mock.`);
  return NextResponse.json(getMockExpress(trackingNumber, carrier));
}
