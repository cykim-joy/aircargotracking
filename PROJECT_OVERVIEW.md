# Shipment Tracker — Project Overview

_최종 업데이트: 2026-07-27 (3차)_

---

## 무엇을 만드는가

항공·특송(DHL·FedEx) 운송 상태를 한 화면에서 조회할 수 있는 내부용 웹 대시보드.
트래킹 번호를 입력하면 현재 상태, 위치, ETD/ETA, 화물 정보를 실시간으로 표시한다.

> **2026-07-27:** 해상(Ocean) 탭 제거. 항공·특송 2탭 구조로 변경.

---

## 결정 사항

| 항목 | 결정 |
|---|---|
| Tech stack | Next.js 14 (App Router) + Tailwind CSS, Vercel 배포 |
| 데이터 소스 | 17track API v2.4 (1차) → 항공사 직접 API (2차) → Mock (최종 fallback) |
| 인증 | 불필요 (내부망·신뢰 환경) |
| 세션 타임아웃 | 8시간 자동 로그아웃 (클라이언트 세션 타이머) |
| 시크릿 관리 | API 키는 Vercel Environment Variables에만 저장 — 코드·GitHub에 절대 포함 금지 |
| 저장소 | Private GitHub 레포지토리 |
| 작업 폴더 | `Downloads/tracking` (모든 파일을 이 폴더에 생성) |

---

## 운영 원칙

**데이터는 채팅 밖에서.** 실제 B/L·AWB 번호나 화물 데이터는 Claude 채팅에 붙여넣지 않는다. 코드만 여기서 작성하고, 실제 데이터는 배포된 앱에서 직접 입력한다.

**시크릿은 코드 밖에서.** 각 캐리어 API 키는 Vercel → Project → Settings → Environment Variables에 저장. `.gitignore`에 `.env.local`이 포함되어 있어 실수로 커밋될 수 없다.

**8시간 자동 로그아웃.** `lib/useSession.ts` 구현. `sessionStorage`(탭 닫으면 자동 소거)에 세션 시작 시각을 기록하고 60초마다 체크. 8시간 경과 시 전체화면 "Session Expired" 오버레이가 뜨고 버튼 클릭으로 새 세션 시작. 서버 상태 없이 동작.

---

## 화면 구성

### 좌측 사이드바 (NavSidebar)

폴더형 네비게이션. 클릭으로 카테고리 열기/닫기 가능.

| 메뉴 | 내용 | 코드 형식 |
|---|---|---|
| 항공사 찾기 | 주요 항공사 (IATA 2-letter 코드) | `/reference/airlines` |
| 공항코드 찾기 | 주요 국제·화물 공항 | `/reference/airports` |

### 우측 메인 — 트래킹 검색

상단 탭으로 운송 모드를 전환하며, 탭 전환 시 입력값·결과가 초기화된다.

---

## 운송 모드별 입력 및 표시 항목

### ✈️ 항공 (Air)

- **입력:** Air Waybill (AWB) No. (예: `180-12345678`)
- **AWB 검증:** 숫자만 11자리 (3자리 prefix + 8자리 serial)
- **표시:** 항공사 식별 카드 (prefix 기반), 편명, 출발·도착 공항, ETD·ATD·ETA·ATA, Pieces·중량·Chargeable Weight, 이벤트 타임라인, FlightRadar24 딥링크
- **API 우선순위:**
  1. 17track API (`SEVENTEEN_TRACK_API_KEY` 설정 시)
  2. 항공사별 직접 API (Air India 098, Asiana 988/526)
  3. Mock + 항공사 cargo 사이트 링크 (항상 표시)

### 📦 특송 (Express)

- **입력:** 캐리어 선택 (DHL·FedEx) + 트래킹 번호
- **표시:** 서비스 타입, 출발·도착 도시, 현재 위치, Est. Delivery·실제 배송일·Signed By, 중량·Dimensions·Pieces, 이벤트 타임라인 (이벤트 코드 포함)
- 헤더 색상: DHL = 노랑, FedEx = 보라 (브랜드 구분)
- **API 우선순위:**
  1. 17track API (`SEVENTEEN_TRACK_API_KEY` 설정 시)
  2. DHL 공식 API (`DHL_API_KEY` 설정 시)
  3. FedEx 공식 API (`FEDEX_CLIENT_ID` + `FEDEX_CLIENT_SECRET` 설정 시)
  4. Mock

---

## 파일 구조

```
tracking/
├── app/
│   ├── api/track/
│   │   ├── ocean/route.ts      ← 해상 API
│   │   ├── air/route.ts        ← 항공 API (17track → Air India → Asiana → mock)
│   │   └── express/route.ts    ← 특송 API (17track → DHL → FedEx → mock)
│   ├── reference/
│   │   ├── airlines/page.tsx   ← 항공사 코드 검색 페이지
│   │   ├── airports/page.tsx   ← 공항 코드 검색 페이지
│   │   ├── shipping/page.tsx   ← 선사 코드 검색 페이지
│   │   └── seaports/page.tsx   ← 항구 코드 검색 페이지
│   ├── layout.tsx              ← 헤더 + NavSidebar + 메인 2-column 레이아웃
│   ├── page.tsx                ← 탭 UI, 검색 폼, 결과 렌더링
│   └── globals.css
├── components/
│   ├── NavSidebar.tsx          ← 폴더형 네비게이션 사이드바
│   ├── OceanResult.tsx         ← 해상 결과 카드
│   ├── AirResult.tsx           ← 항공 결과 카드 (항공사 카드 + FR24 + 타임라인)
│   └── ExpressResult.tsx       ← 특송 결과 카드 (브랜드 색상 + 타임라인)
├── lib/
│   ├── types.ts                ← 공유 TypeScript 타입 (Ocean·Air·Express)
│   ├── mockData.ts             ← 실제 API 연결 전 사용하는 목업 데이터
│   ├── useSession.ts           ← 8시간 세션 타이머 훅
│   ├── referenceData.ts        ← 항공사·공항·선사·항구 정적 코드 데이터
│   ├── awbPrefixes.ts          ← AWB 3-digit prefix → 항공사 매핑 + cargo URL 빌더
│   └── 17track.ts              ← 17track API v2.4 클라이언트 유틸리티
├── .env.example                ← 환경변수 템플릿 (→ .env.local로 복사 후 사용)
├── DEPLOY.md                   ← 배포 절차 상세 가이드
└── PROJECT_OVERVIEW.md         ← 이 파일
```

---

## 로컬 실행

```bash
cd C:\Users\김채연\Downloads\tracking
npm run dev    # http://localhost:3000
```

- `node_modules`가 이미 설치되어 있으면 `npm install` 생략 가능
- API 키 없이도 mock 데이터로 UI 전체 동작 확인 가능
- 404 또는 탭 반응 없음 → `.next` 폴더 삭제 후 `npm run dev` 재시작, 브라우저 Ctrl+Shift+R

---

## 환경변수 설정

`.env.example`을 `.env.local`로 복사 후 값을 채운다. Vercel 배포 시에는 환경변수 UI에서 직접 입력.

| 변수 | 용도 | 가입 경로 |
|---|---|---|
| `SEVENTEEN_TRACK_API_KEY` | 항공·특송 통합 추적 (1순위) | https://api.17track.net |
| `DHL_API_KEY` | DHL Express 공식 API | https://developer.dhl.com |
| `FEDEX_CLIENT_ID` | FedEx 공식 API | https://developer.fedex.com |
| `FEDEX_CLIENT_SECRET` | FedEx 공식 API | https://developer.fedex.com |
| `OCEAN_API_URL` | 해상 선사 API | 선사별 상이 |
| `OCEAN_API_KEY` | 해상 선사 API | 선사별 상이 |

---

## 17track API 정책 (2026-01-07 이후)

- 신규 계정 **최초 200건 무료** (매월 갱신 아님 — 일회성)
- 무료 소진 후 유료 플랜 필요
- API 흐름: `POST /register` → `POST /getRealTimeTrackInfo` (2-step)
- 항공 AWB는 carrier 코드 없이 자동 감지; DHL=2151, FedEx=100003

---

## 항공사별 직접 API 현황

| 항공사 | AWB Prefix | 방식 | 상태 |
|---|---|---|---|
| Air India | 098 | `api.airindia.com/cargo/v1/track` (kvtoken 인증) | 구현됨, 실환경 검증 필요 |
| Asiana | 988 / 526 | `cargo.flyasiana.com/api/cargo/tracking` | 구현됨 |
| Korean Air | 180 | cargoportal API (body 포맷 미확인) | mock + 링크만 |
| Emirates | 176 | 미조사 | mock + 링크만 |

### track-trace.com 조사 결론

`track-trace.com/aircargo`는 데이터 aggregator가 아님. AWB prefix로 항공사를 식별한 뒤 해당 항공사 cargo 사이트 URL만 반환하는 **리다이렉터**. Air India는 iframe 차단(`X-Frame-Options`)으로 표시조차 안 됨. 활용 가치 없음.

---

## 보안 조치 (적용 완료)

- 모든 API 라우트: 입력값 정규식 검증 (AWB, B/L, 트래킹 번호)
- 외부 API 에러 메시지는 서버 로그에만 기록, 클라이언트에 노출 안 함
- 캐리어 화이트리스트 검증 (`"DHL" | "FEDEX"`)
- `AbortSignal.timeout()` 으로 외부 API 호출 타임아웃 처리

---

## 알려진 이슈 및 해결책

| 이슈 | 원인 | 해결 |
|---|---|---|
| 파일 작성 시 내용 잘림 | Write 도구가 `─` (U+2500) 포함 파일을 silently truncate | 해당 문자를 `-`로 교체하거나 bash heredoc 사용 |
| 탭 클릭 반응 없음 | `.next` 캐시 오염 | `.next` 폴더 삭제 후 `npm run dev` 재시작 |

---

## Vercel 배포

```bash
npm i -g vercel
vercel
```

Private GitHub 레포를 Vercel에 연결하면 push 시 자동 배포.
Vercel → Project → Settings → Environment Variables에서 키 관리.

---

## 세션 타임아웃 변경

`lib/useSession.ts`의 `SESSION_DURATION_MS` 수정:

```ts
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;  // 현재 8시간
```

---

## 항공 편명 실시간 추적 (Flight Number Tracking)

_추가: 2026-07-15_

항공 Air 탭에서 IATA 편명(예: `EK109`, `KE001`)을 입력하면 출발/도착 공항, ATD, ETA, 운항 상태, FlightRadar24 딥링크를 표시하는 기능.

### 최종 구현 방식

| 항목 | 내용 |
|---|---|
| 데이터 소스 | **Aviationstack** 무료 플랜 (월 100회) |
| 입력 형식 | IATA 편명 — AWB에 기재된 형식과 동일 (`EK109`, `KE001` 등) |
| API 엔드포인트 | `POST /api/track/flight` |
| 지도 | 제거 (무료 플랜은 실시간 좌표 미제공) |
| 현재 위치 확인 | FlightRadar24 딥링크 버튼 (`Check Current Position`) |
| 환경변수 | `AVIATIONSTACK_API_KEY` |

### 데이터 소스 조사 과정

IATA 편명으로 실시간 위치를 조회하는 과정에서 여러 소스를 시도했다.

| 소스 | 결과 | 비고 |
|---|---|---|
| FlightRadar24 `/v1/search/web/find` | HTTP 403 (Cloudflare) | 서버에서 접근 불가 |
| FR24 zones feed (`data-live.flightradar24.com/zones/fcgi/feed.js`) | HTTP 403 (Cloudflare) | 서버에서 접근 불가 |
| FR24 clickhandler (`data-live.flightradar24.com/clickhandler/?callsign=UAE17K`) | 1-2회 성공, 3회째 HTTP 429 | ICAO callsign 필요; 배치 호출 시 rate-limit |
| ADS-B Exchange (`globe.adsbexchange.com/re-api`) | HTTP 403 | 서버에서 접근 불가 |
| OpenSky Network `/api/states/all` | HTTP 200 ✅ | 실시간 항공기 위치 반환, 49-50개 UAE* callsign 확인 |
| OpenSky Network `/api/routes?callsign=...` | HTTP 404 (대부분) | DB 커버리지 낮음 — IATA 매칭 불가 |
| **Aviationstack** `/v1/flights?flight_iata=EK109` | HTTP 200 ✅ | IATA 편명 직접 조회, ATD/ETA/항공사 반환 |

### 핵심 발견 사항

**IATA vs ICAO 불일치 (Emirates)**
- AWB에는 항상 IATA 편명 기재 (`EK109`)
- FR24 clickhandler는 ICAO callsign 필요 (`UAE17K`)
- EK109 → UAE17K는 단순 prefix 교체가 아닌 비연속적 코드 — 자동 변환 공식 없음
- 대부분의 항공사(KE→KAL, QR→QTR 등)는 prefix 교체 + 동일 번호로 매칭 가능
- Emirates, 일부 항공사는 예외 → IATA 직접 조회 API(Aviationstack)가 근본 해결책

**Aviationstack 무료 플랜 timezone 이슈**
- 무료 플랜은 현지 시간을 UTC로 잘못 태깅해서 반환 (`12:24 현지시간` → `12:24+00:00`)
- `new Date()` 변환 시 9시간 추가되어 `21:24 KST`로 표시됨 (FR24: `12:24 현지시간`)
- 해결: ISO string에서 HH:MM을 직접 파싱하여 timezone 변환 없이 표시

### 수정된 파일

| 파일 | 변경 내용 |
|---|---|
| `app/api/track/flight/route.ts` | Aviationstack API 호출 로직으로 전면 교체 |
| `components/FlightResult.tsx` | Leaflet 지도 제거, ATD/ETA 카드 + FR24 버튼으로 재설계 |
| `lib/types.ts` | `FlightTrackingResponse`에 `icaoCallsign: string | null` 필드 추가 |
| `.env.example` | `AVIATIONSTACK_API_KEY` 항목 추가 |

### Aviationstack API

- 가입: https://aviationstack.com (무료 플랜: 월 100회)
- 무료 플랜은 HTTP만 지원 (HTTPS 불가)
- 엔드포인트: `GET http://api.aviationstack.com/v1/flights?access_key=KEY&flight_iata=EK109&limit=1`
- 반환 필드: `flight_status`, `departure.actual`, `arrival.estimated`, `departure.iata`, `arrival.iata`, `flight.icao`, `airline.name`

### 환경변수 추가

| 변수 | 용도 | 가입 경로 |
|---|---|---|
| `AVIATIONSTACK_API_KEY` | 항공 편명 ATD/ETA 조회 | https://aviationstack |

---

## 변경 이력

| 날짜 | 내용 | 수정 파일 |
|---|---|---|
| 2026-07-27 | 해상(Ocean) 탭 제거. 항공·특송 2탭 구조로 변경. 사이드바에서 선사 찾기·항구코드 찾기 제거. | `app/page.tsx`, `components/NavSidebar.tsx` |
| 2026-07-15 | 항공 편명 실시간 추적 기능 추가 (Aviationstack API). Leaflet 지도 제거, FlightRadar24 딥링크로 대체. | `app/api/track/flight/route.ts`, `components/FlightResult.tsx`, `lib/types.ts`, `.env.example` |