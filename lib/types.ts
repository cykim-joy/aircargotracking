// ─── Shared ───────────────────────────────────────────────────────────────────

export type TransportMode = "ocean" | "air" | "express";

// ─── Ocean (해상) ──────────────────────────────────────────────────────────────

export type OceanStatus =
  | "BOOKING_CONFIRMED"
  | "CARGO_RECEIVED"
  | "LOADED"
  | "DEPARTED"
  | "IN_TRANSIT"
  | "ARRIVED"
  | "DISCHARGED"
  | "CUSTOMS_CLEARED"
  | "DELIVERED";

export interface OceanContainer {
  number: string;
  type: string;
  sealNumber?: string;
  weightKg?: number;
}

export interface OceanTrackingResponse {
  mode: "ocean";
  blNumber: string;
  carrierName: string;
  vesselName: string;
  voyageNumber: string;
  status: OceanStatus;
  statusLabel: string;
  polCode: string;
  polName: string;
  podCode: string;
  podName: string;
  etd: string | null;
  eta: string | null;
  atd: string | null;
  ata: string | null;
  currentLocation: string;
  lastUpdated: string;
  containers: OceanContainer[];
}

// ─── Air (항공) ────────────────────────────────────────────────────────────────

/** AWB prefix 조회로 식별된 항공사 정보 */
export interface AirlineIdentified {
  prefix: string;
  iata: string;
  name: string;
  nameKo: string;
  country: string;
  /** 항공사 cargo tracking 사이트 URL (awb 치환 완료) */
  trackingUrl: string;
}

export type AirStatus =
  | "BOOKED"
  | "PICKED_UP"
  | "AT_ORIGIN"
  | "DEPARTED"
  | "IN_TRANSIT"
  | "AT_HUB"
  | "ARRIVED"
  | "CUSTOMS_CLEARANCE"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED";

export interface AirEvent {
  timestamp: string;
  location: string;
  description: string;
}

export interface AirTrackingResponse {
  mode: "air";
  awbNumber: string;
  airlineName: string;
  flightNumber: string;
  /** AWB prefix 조회로 식별된 항공사 (항상 포함) */
  airline?: AirlineIdentified;
  /** FlightRadar24 항공편 딥링크 */
  flightRadar24Url?: string;
  /** 실제 데이터 여부 (false = mock) */
  isMockData?: boolean;
  status: AirStatus;
  statusLabel: string;
  originCode: string;
  originName: string;
  destCode: string;
  destName: string;
  etd: string | null;
  eta: string | null;
  atd: string | null;
  ata: string | null;
  pieces: number;
  weightKg: number;
  chargeableWeightKg: number;
  currentLocation: string;
  lastUpdated: string;
  events: AirEvent[];
}

// ─── Express / 특송 (DHL · FedEx) ─────────────────────────────────────────────

export type ExpressCarrier = "DHL" | "FEDEX";

export type ExpressStatus =
  | "SHIPMENT_PICKED_UP"
  | "IN_TRANSIT"
  | "WITH_DELIVERY_COURIER"
  | "DELIVERED"
  | "DELIVERY_ATTEMPTED"
  | "EXCEPTION";

export interface ExpressEvent {
  timestamp: string;
  location: string;
  description: string;
  code?: string;
}

export interface ExpressTrackingResponse {
  mode: "express";
  trackingNumber: string;
  carrier: ExpressCarrier;
  status: ExpressStatus;
  statusLabel: string;
  serviceType: string;
  originCity: string;
  originCountry: string;
  destCity: string;
  destCountry: string;
  estimatedDelivery: string | null;
  deliveredAt: string | null;
  weightKg: number;
  dimensions?: string;
  pieces: number;
  signedBy?: string;
  currentLocation: string;
  lastUpdated: string;
  events: ExpressEvent[];
}

// ─── Union ────────────────────────────────────────────────────────────────────

// Flight (real-time position by flight number)

export type FlightStatus = "IN_AIR" | "ON_GROUND" | "SCHEDULED" | "LANDED" | "UNKNOWN";

export interface FlightTrackingResponse {
  mode: "flight";
  flightNumber: string;
  registration: string | null;
  aircraftModel: string | null;
  airline: string | null;
  lat: number | null;
  lng: number | null;
  altitude: number | null;
  speed: number | null;
  heading: number | null;
  vertRate: number | null;
  originCode: string | null;
  originName: string | null;
  destCode: string | null;
  destName: string | null;
  atd: string | null;
  eta: string | null;
  status: FlightStatus;
  isOnGround: boolean;
  lastUpdated: string;
  icaoCallsign: string | null;
}


export type TrackingResponse =
  | OceanTrackingResponse
  | AirTrackingResponse
  | ExpressTrackingResponse
  | FlightTrackingResponse;

export interface ApiError {
  message: string;
}
