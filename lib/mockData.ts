import type {
  OceanTrackingResponse,
  AirTrackingResponse,
  ExpressTrackingResponse,
} from "./types";

// ─── Ocean mock ───────────────────────────────────────────────────────────────

export function getMockOcean(blNumber: string): OceanTrackingResponse {
  return {
    mode: "ocean",
    blNumber,
    carrierName: "Demo Carrier",
    vesselName: "EVER GIVEN",
    voyageNumber: "0012E",
    status: "IN_TRANSIT",
    statusLabel: "In Transit",
    polCode: "KRPUS",
    polName: "Busan, South Korea",
    podCode: "NLRTM",
    podName: "Rotterdam, Netherlands",
    etd: "2026-07-05T08:00:00Z",
    eta: "2026-07-28T14:00:00Z",
    atd: "2026-07-05T09:15:00Z",
    ata: null,
    currentLocation: "Indian Ocean (approx. 8°N 72°E)",
    lastUpdated: new Date().toISOString(),
    containers: [
      { number: "DEMO1234567", type: "40HC", sealNumber: "SL00001", weightKg: 18500 },
      { number: "DEMO7654321", type: "20GP", sealNumber: "SL00002", weightKg: 9800 },
    ],
  };
}

// ─── Air mock ─────────────────────────────────────────────────────────────────

export function getMockAir(awbNumber: string): AirTrackingResponse {
  return {
    mode: "air",
    awbNumber,
    airlineName: "Korean Air Cargo",
    flightNumber: "KE7201",
    status: "IN_TRANSIT",
    statusLabel: "In Transit",
    originCode: "ICN",
    originName: "Incheon International, Seoul",
    destCode: "FRA",
    destName: "Frankfurt Airport",
    etd: "2026-07-09T22:30:00Z",
    eta: "2026-07-10T06:15:00Z",
    atd: "2026-07-09T22:47:00Z",
    ata: null,
    pieces: 5,
    weightKg: 320,
    chargeableWeightKg: 340,
    currentLocation: "In flight — estimated over Central Asia",
    lastUpdated: new Date().toISOString(),
    events: [
      {
        timestamp: "2026-07-09T18:00:00Z",
        location: "ICN — Incheon International",
        description: "Shipment picked up from shipper",
      },
      {
        timestamp: "2026-07-09T20:30:00Z",
        location: "ICN — Incheon International",
        description: "Accepted at origin",
      },
      {
        timestamp: "2026-07-09T22:47:00Z",
        location: "ICN — Incheon International",
        description: "Departed from origin",
      },
    ],
  };
}

// ─── Express mock ─────────────────────────────────────────────────────────────

export function getMockExpress(
  trackingNumber: string,
  carrier: "DHL" | "FEDEX"
): ExpressTrackingResponse {
  return {
    mode: "express",
    trackingNumber,
    carrier,
    status: "IN_TRANSIT",
    statusLabel: "In Transit",
    serviceType:
      carrier === "DHL" ? "DHL Express Worldwide" : "FedEx International Priority",
    originCity: "Seoul",
    originCountry: "KR",
    destCity: "Amsterdam",
    destCountry: "NL",
    estimatedDelivery: "2026-07-12T23:59:00Z",
    deliveredAt: null,
    weightKg: 4.5,
    dimensions: "35×25×20 cm",
    pieces: 1,
    signedBy: undefined,
    currentLocation: "Leipzig Hub, Germany",
    lastUpdated: new Date().toISOString(),
    events: [
      {
        timestamp: "2026-07-09T10:00:00Z",
        location: "Seoul, KR",
        description: "Shipment picked up",
        code: "PU",
      },
      {
        timestamp: "2026-07-09T14:30:00Z",
        location: "Incheon Gateway, KR",
        description: "Processed at origin facility",
        code: "PO",
      },
      {
        timestamp: "2026-07-10T03:00:00Z",
        location: "Leipzig Hub, DE",
        description: "Arrived at hub",
        code: "AR",
      },
      {
        timestamp: "2026-07-10T05:45:00Z",
        location: "Leipzig Hub, DE",
        description: "Departed from hub",
        code: "DF",
      },
    ],
  };
}
