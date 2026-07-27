import { NextRequest, NextResponse } from "next/server";
import type { FlightTrackingResponse } from "@/lib/types";

const FLIGHT_RE = /^([A-Z]{2,3})\s*(\d{1,4}[A-Z]?)$/;

interface AsData {
  flight_date?: string;
  flight_status?: string;
  departure?: { iata?: string; airport?: string; actual?: string; estimated?: string; scheduled?: string };
  arrival?: { iata?: string; airport?: string; actual?: string; estimated?: string; scheduled?: string };
  flight?: { number?: string; iata?: string; icao?: string };
  aircraft?: { registration?: string; iata?: string };
  airline?: { name?: string };
}

const STATUS_MAP: Record<string, FlightTrackingResponse["status"]> = {
  active: "IN_AIR", landed: "LANDED", scheduled: "SCHEDULED",
  cancelled: "UNKNOWN", incident: "UNKNOWN", diverted: "IN_AIR",
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const raw = String(body.flightNumber ?? "").trim().toUpperCase();
    const m = FLIGHT_RE.exec(raw);
    if (!m) {
      return NextResponse.json({ message: "\uc62c\ubc14\ub978 \ud3b8\uba85 \ud615\uc2dd\uc774 \uc544\ub2d9\ub2c8\ub2e4." }, { status: 400 });
    }

    const iataFlight = m[1] + m[2];
    const apiKey = process.env.AVIATIONSTACK_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ message: "AVIATIONSTACK_API_KEY \ubbf8\uc124\uc815" }, { status: 500 });
    }

    const url = "http://api.aviationstack.com/v1/flights"
      + "?access_key=" + encodeURIComponent(apiKey)
      + "&flight_iata=" + encodeURIComponent(iataFlight)
      + "&limit=1";

    const r = await fetch(url, { signal: AbortSignal.timeout(15_000), cache: "no-store" });
    if (!r.ok) {
      return NextResponse.json({ message: "Aviationstack HTTP " + r.status }, { status: 502 });
    }

    const json = (await r.json()) as { data?: AsData[]; error?: { message?: string } };
    if (json.error) {
      return NextResponse.json({ message: "Aviationstack: " + (json.error.message ?? "error") }, { status: 502 });
    }

    const flight: AsData | undefined = json.data?.[0];
    if (!flight) {
      const notFound: FlightTrackingResponse = {
        mode: "flight", flightNumber: iataFlight,
        registration: null, aircraftModel: null, airline: null,
        lat: null, lng: null, altitude: null, speed: null, heading: null, vertRate: null,
        originCode: null, originName: null, destCode: null, destName: null,
        atd: null, eta: null, status: "UNKNOWN", isOnGround: false,
        lastUpdated: new Date().toISOString(), icaoCallsign: null,
      };
      return NextResponse.json(notFound);
    }

    // Log raw times for debugging timezone/delay issues
    console.log("[flight]", JSON.stringify({
      date: flight.flight_date,
      status: flight.flight_status,
      dep_sched: flight.departure?.scheduled,
      dep_est:   flight.departure?.estimated,
      dep_act:   flight.departure?.actual,
      arr_sched: flight.arrival?.scheduled,
      arr_est:   flight.arrival?.estimated,
      arr_act:   flight.arrival?.actual,
    }));

    const status: FlightTrackingResponse["status"] = STATUS_MAP[flight.flight_status ?? ""] ?? "UNKNOWN";
    const atd = flight.departure?.actual ?? null;
    const eta = flight.arrival?.estimated ?? flight.arrival?.scheduled ?? null;

    const result: FlightTrackingResponse = {
      mode: "flight",
      flightNumber: flight.flight?.iata ?? iataFlight,
      registration: flight.aircraft?.registration ?? null,
      aircraftModel: flight.aircraft?.iata ?? null,
      airline: flight.airline?.name ?? null,
      lat: null, lng: null, altitude: null, speed: null, heading: null, vertRate: null,
      originCode: flight.departure?.iata ?? null,
      originName: flight.departure?.airport ?? null,
      destCode: flight.arrival?.iata ?? null,
      destName: flight.arrival?.airport ?? null,
      atd, eta, status,
      isOnGround: status === "ON_GROUND",
      lastUpdated: new Date().toISOString(),
      icaoCallsign: flight.flight?.icao ?? null,
    };
    return NextResponse.json(result);

  } catch (err) {
    console.error("[/api/track/flight]", err);
    return NextResponse.json({ message: "\ud56d\uacf5\ud3b8 \uc870\ud68c \uc2e4\ud328", _debug: String(err) }, { status: 500 });
  }
}
