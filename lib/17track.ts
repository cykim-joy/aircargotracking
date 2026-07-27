/**
 * 17track API v2.4 client
 *
 * Docs: https://api.17track.net/en/doc
 *
 * Flow:
 *  1. POST /register  — 추적번호 등록 (최초 1회)
 *  2. POST /getRealTimeTrackInfo — 실시간 데이터 조회
 *
 * Env var required:
 *   SEVENTEEN_TRACK_API_KEY  (Vercel 환경변수에 저장)
 *
 * Known carrier codes (carrier 파라미터 미입력 시 17track이 자동 감지):
 *   DHL Express   : 2151
 *   FedEx         : 100003
 *   UPS           : 2
 *   Air cargo AWB : 자동 감지 (prefix 기반)
 */

const BASE_URL = "https://api.17track.net/track/v2.4";

// ─── 17track carrier code 매핑 (AWB prefix → carrier code) ───────────────────
// 17track이 자동 감지하므로 대부분 생략 가능. 명시하면 정확도 향상.
export const CARRIER_CODE: Record<string, number> = {
  DHL: 2151,
  FEDEX: 100003,
  UPS: 2,
  // Air cargo (AWB prefix)
  // 자동 감지에 맡김 — 필요 시 https://www.17track.net/en/carriers 에서 확인
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TrackRequest {
  number: string;
  carrier?: number; // optional — auto-detect if omitted
}

export interface TrackEvent {
  time_iso: string;
  time_utc: string;
  description: string;
  location: string;
  stage: string;
}

export interface TrackProvider {
  provider: { name: string; alias: string; key: number };
  events: TrackEvent[];
  latest_event?: TrackEvent;
  latest_sync_status?: string;
}

export interface TrackInfo {
  shipping_info?: {
    shipper_address?: { country?: string; state?: string; city?: string };
    recipient_address?: { country?: string; state?: string; city?: string };
  };
  latest_event_info?: string;
  latest_event_time?: string;
  package_status?: number;   // 17track 패키지 상태 코드
  days_of_transit?: number;
  tracking?: {
    providers?: TrackProvider[];
  };
}

export interface SevenTrackResult {
  number: string;
  carrier: number;
  track_info?: TrackInfo;
}

export interface SevenTrackResponse {
  code: number; // 0 = success
  data?: {
    accepted?: SevenTrackResult[];
    rejected?: { number: string; error: { code: number; message: string } }[];
  };
}

// ─── 패키지 상태 코드 → 우리 상태 문자열 변환 ────────────────────────────────
// https://api.17track.net/en/doc#status-codes
const STATUS_MAP: Record<number, { status: string; label: string }> = {
  0:  { status: "BOOKED",          label: "Not Found" },
  10: { status: "BOOKED",          label: "Pending" },
  20: { status: "PICKED_UP",       label: "Picked Up" },
  30: { status: "IN_TRANSIT",      label: "In Transit" },
  35: { status: "AT_HUB",          label: "Expired" },
  40: { status: "OUT_FOR_DELIVERY",label: "Undelivered" },
  41: { status: "OUT_FOR_DELIVERY",label: "Ready for Pickup" },
  42: { status: "OUT_FOR_DELIVERY",label: "Out for Delivery" },
  50: { status: "DELIVERED",       label: "Delivered" },
  60: { status: "CUSTOMS_CLEARANCE",label: "Returned" },
};

export function mapPackageStatus(code?: number): { status: string; label: string } {
  if (code == null) return { status: "IN_TRANSIT", label: "In Transit" };
  return STATUS_MAP[code] ?? { status: "IN_TRANSIT", label: "In Transit" };
}

// ─── API helpers ──────────────────────────────────────────────────────────────

function getApiKey(): string {
  return process.env.SEVENTEEN_TRACK_API_KEY ?? "";
}

async function sevenPost<T>(
  endpoint: string,
  body: unknown
): Promise<T | null> {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn("[17track] SEVENTEEN_TRACK_API_KEY not set");
    return null;
  }
  try {
    const res = await fetch(`${BASE_URL}/${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "17token": apiKey,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      console.warn(`[17track] ${endpoint} → HTTP ${res.status}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`[17track] ${endpoint} failed:`, err);
    return null;
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * 추적번호를 17track에 등록. 이미 등록된 번호도 rejected 없이 accepted로 반환됨.
 */
export async function register(requests: TrackRequest[]): Promise<boolean> {
  const res = await sevenPost<SevenTrackResponse>("register", requests);
  if (!res || res.code !== 0) return false;
  const accepted = res.data?.accepted ?? [];
  return accepted.length > 0;
}

/**
 * 실시간으로 carrier에서 직접 추적 데이터를 가져옴.
 * register → getRealTimeTrackInfo 순서로 사용.
 */
export async function getRealTimeTrackInfo(
  requests: TrackRequest[]
): Promise<SevenTrackResult[]> {
  const res = await sevenPost<SevenTrackResponse>("getRealTimeTrackInfo", requests);
  if (!res || res.code !== 0) return [];
  return res.data?.accepted ?? [];
}

/**
 * 등록 + 실시간 조회를 한 번에 수행하는 convenience 함수.
 */
export async function trackRealTime(
  number: string,
  carrier?: number
): Promise<SevenTrackResult | null> {
  const req: TrackRequest[] = [{ number, ...(carrier ? { carrier } : {}) }];

  // Step 1: register
  await register(req);

  // Step 2: real-time fetch (잠시 후 데이터가 준비될 수 있으나, 대부분 즉시 반환)
  const results = await getRealTimeTrackInfo(req);
  return results.find((r) => r.number === number) ?? null;
}

/**
 * 17track 응답에서 첫 번째 provider의 이벤트 배열을 추출.
 */
export function extractEvents(result: SevenTrackResult): TrackEvent[] {
  const providers = result.track_info?.tracking?.providers ?? [];
  if (providers.length === 0) return [];
  return providers[0].events ?? [];
}
