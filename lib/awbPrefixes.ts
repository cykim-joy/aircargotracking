/**
 * Master Air Waybill (MAWB) 3-digit prefix → airline mapping
 * Source: IATA Airline Directory (airline-directory.pdf in project folder)
 *
 * trackingUrl: {awb} placeholder is replaced at runtime with the full AWB number
 */

export interface AirlineInfo {
  prefix: string;
  iata: string;    // IATA 2-letter airline code
  name: string;    // Official name (from IATA directory)
  nameKo: string;  // Korean name
  country: string; // ISO 2-letter country code
  trackingUrl: string;
}

export const AWB_PREFIXES: Record<string, AirlineInfo> = {
  // ─── From IATA Airline Directory ───────────────────────────────────────────

  "001": { prefix: "001", iata: "AA", name: "American Airlines Inc.",                          nameKo: "아메리칸 항공",        country: "US", trackingUrl: "https://www.aa.com/cargo/track?trackNumber={awb}" },
  "006": { prefix: "006", iata: "DL", name: "Delta Air Lines, Inc.",                           nameKo: "델타 항공",            country: "US", trackingUrl: "https://www.deltacargo.com/Cargo/home/trackyourshipment?awb={awb}" },
  "014": { prefix: "014", iata: "AC", name: "Air Canada",                                      nameKo: "에어캐나다",           country: "CA", trackingUrl: "https://www.aircanada.com/en/s/cargo/track-cargo?awb={awb}" },
  "016": { prefix: "016", iata: "UA", name: "United Airlines, Inc.",                           nameKo: "유나이티드 항공",      country: "US", trackingUrl: "https://www.unitedcargo.com/en/us/plan-and-track/track-a-shipment.html?awb={awb}" },
  "020": { prefix: "020", iata: "LH", name: "Lufthansa Cargo AG",                              nameKo: "루프트한자 카고",      country: "DE", trackingUrl: "https://lufthansa-cargo.com/en/operations/track-and-trace?awb={awb}" },
  "023": { prefix: "023", iata: "FX", name: "FedEx",                                           nameKo: "페덱스",               country: "US", trackingUrl: "https://www.fedex.com/fedextrack/?trknbr={awb}" },
  "044": { prefix: "044", iata: "AR", name: "Aerolineas Argentinas S.A.",                      nameKo: "아에로리네아스 아르헨티나", country: "AR", trackingUrl: "https://www.aerolineas.com.ar/en/cargo" },
  "045": { prefix: "045", iata: "LA", name: "LATAM Airlines Group S.A.",                       nameKo: "라탐 항공",            country: "BR", trackingUrl: "https://cargo.latam.com/en/tracking?awb={awb}" },
  "047": { prefix: "047", iata: "TP", name: "TAP Portugal",                                    nameKo: "TAP 포르투갈",         country: "PT", trackingUrl: "https://www.tap.pt/en/corporate/tapportugalcargo/tracking?awb={awb}" },
  "053": { prefix: "053", iata: "EI", name: "Aer Lingus Limited",                              nameKo: "에어 링거스",          country: "IE", trackingUrl: "https://www.aerlingus.com/cargo" },
  "055": { prefix: "055", iata: "AZ", name: "Alitalia Societa Aerea Italiana S.p.A",           nameKo: "알리탈리아",           country: "IT", trackingUrl: "https://www.alitalia.com/en_en/fly-alitalia/alitalia-cargo.html" },
  "057": { prefix: "057", iata: "AF", name: "Air France",                                      nameKo: "에어프랑스",           country: "FR", trackingUrl: "https://www.afklcargo.com/WW/en/common/track_trace/track_trace.jsp?awb={awb}" },
  "065": { prefix: "065", iata: "SV", name: "Saudi Arabian Airlines Corporation",               nameKo: "사우디아라비아 항공",  country: "SA", trackingUrl: "https://cargo.saudia.com/tracking?awb={awb}" },
  "071": { prefix: "071", iata: "ET", name: "Ethiopian Airlines",                              nameKo: "에티오피아 항공",      country: "ET", trackingUrl: "https://ethiopiancargo.com/shipment-tracking?awb={awb}" },
  "074": { prefix: "074", iata: "KL", name: "KLM",                                             nameKo: "KLM",                  country: "NL", trackingUrl: "https://www.afklcargo.com/WW/en/common/track_trace/track_trace.jsp?awb={awb}" },
  "075": { prefix: "075", iata: "IB", name: "Iberia Lineas Aereas de Espana S.A.",             nameKo: "이베리아 항공",        country: "ES", trackingUrl: "https://www.iberia.com/cargo/tracking/?awb={awb}" },
  "079": { prefix: "079", iata: "PR", name: "Philippine Airlines, Inc.",                       nameKo: "필리핀 항공",          country: "PH", trackingUrl: "https://cargo.philippineairlines.com/tracking?awb={awb}" },
  "080": { prefix: "080", iata: "LO", name: "LOT Polish Airlines",                             nameKo: "LOT 폴란드 항공",      country: "PL", trackingUrl: "https://lotcargo.com/tracking/?awb={awb}" },
  "081": { prefix: "081", iata: "QF", name: "Qantas Airways Ltd.",                             nameKo: "콴타스 항공",          country: "AU", trackingUrl: "https://www.qantasfreight.com/tracking?awb={awb}" },
  "083": { prefix: "083", iata: "SA", name: "South African Airways",                           nameKo: "남아프리카 항공",      country: "ZA", trackingUrl: "https://www.flysaa.com/za/en/page/cargo/tracking" },
  "086": { prefix: "086", iata: "NZ", name: "Air New Zealand Limited",                         nameKo: "에어뉴질랜드",         country: "NZ", trackingUrl: "https://www.airnewzealandcargo.com/tracking?awb={awb}" },
  "098": { prefix: "098", iata: "AI", name: "Air India Limited",                               nameKo: "에어인디아",           country: "IN", trackingUrl: "https://www.airindia.com/cargo/tracking?awb={awb}" },
  "105": { prefix: "105", iata: "AY", name: "Finnair Oyj",                                     nameKo: "핀에어",               country: "FI", trackingUrl: "https://finnair.com/en/cargo/tracking?awb={awb}" },
  "106": { prefix: "106", iata: "BW", name: "Caribbean Airlines Limited",                      nameKo: "카리브안 항공",        country: "TT", trackingUrl: "https://www.caribbean-airlines.com/cargo" },
  "108": { prefix: "108", iata: "FI", name: "Icelandair ehf.",                                 nameKo: "아이슬란드에어",       country: "IS", trackingUrl: "https://www.icelandair.com/cargo" },
  "112": { prefix: "112", iata: "CK", name: "China Cargo Airlines Ltd.",                       nameKo: "중국화물항공",         country: "CN", trackingUrl: "https://www.chinacargo.com/tracking?awb={awb}" },
  "114": { prefix: "114", iata: "LY", name: "El Al Israel Airlines Ltd.",                      nameKo: "엘알 이스라엘 항공",  country: "IL", trackingUrl: "https://www.elal.com/en/Cargo/Pages/Tracking.aspx?awb={awb}" },
  "117": { prefix: "117", iata: "SK", name: "Scandinavian Airlines System (SAS)",              nameKo: "스칸디나비아 항공",    country: "SE", trackingUrl: "https://www.sas.se/en/travel-info/cargo/track-shipment/?awb={awb}" },
  "118": { prefix: "118", iata: "DT", name: "TAAG - Linhas Aereas de Angola",                  nameKo: "TAAG 앙골라 항공",     country: "AO", trackingUrl: "https://www.taag.com/en/cargo" },
  "125": { prefix: "125", iata: "BA", name: "British Airways p.l.c.",                          nameKo: "영국항공",             country: "GB", trackingUrl: "https://www.iagcargo.com/en/pages/track-shipment?awb={awb}" },
  "131": { prefix: "131", iata: "JL", name: "Japan Airlines Co., Ltd.",                        nameKo: "일본항공",             country: "JP", trackingUrl: "https://www.jal.co.jp/jal/cargo/tracking/?awbNo={awb}" },
  "139": { prefix: "139", iata: "AM", name: "Aeromexico",                                      nameKo: "아에로멕시코",         country: "MX", trackingUrl: "https://www.aeromexico.com/en-us/cargo/tracking?awb={awb}" },
  "147": { prefix: "147", iata: "AT", name: "Royal Air Maroc",                                 nameKo: "로얄 에어 마록",       country: "MA", trackingUrl: "https://www.royalairmaroc.com/en-us/cargo?awb={awb}" },
  "157": { prefix: "157", iata: "QR", name: "Qatar Airways (Q.C.S.C.)",                        nameKo: "카타르항공",           country: "QA", trackingUrl: "https://qrcargo.com/s/track-shipment?documentType=MAWB&documentNumber={awb}" },
  "160": { prefix: "160", iata: "CX", name: "Cathay Pacific Airways Ltd.",                     nameKo: "캐세이퍼시픽",         country: "HK", trackingUrl: "https://www.cathaypacific.com/content/dam/cx/cargo/tracking.html" },
  "172": { prefix: "172", iata: "CV", name: "Cargolux Airlines International S.A.",            nameKo: "카고룩스",             country: "LU", trackingUrl: "https://www.cargolux.com/Shipment-tracking/?awb={awb}" },
  "176": { prefix: "176", iata: "EK", name: "Emirates",                                        nameKo: "에미레이트",           country: "AE", trackingUrl: "https://eskycargo.com/app/eSkyPortal/?track={awb}" },
  "179": { prefix: "179", iata: "HA", name: "Aztec Worldwide Airlines Inc.",                   nameKo: "아즈텍 항공",          country: "US", trackingUrl: "" },
  "180": { prefix: "180", iata: "KE", name: "Korean Air Lines Co. Ltd.",                       nameKo: "대한항공",             country: "KR", trackingUrl: "https://cargo.koreanair.com/en/tracking-info?awbNo={awb}" },
  "202": { prefix: "202", iata: "TA", name: "TACA International Airlines S.A.",                nameKo: "타카 인터내셔널",      country: "SV", trackingUrl: "" },
  "205": { prefix: "205", iata: "NH", name: "All Nippon Airways Co. Ltd.",                     nameKo: "전일본공수 (ANA)",     country: "JP", trackingUrl: "https://anacargo.jp/en/track/?awbNo={awb}" },
  "229": { prefix: "229", iata: "KU", name: "Kuwait Airways",                                  nameKo: "쿠웨이트 항공",        country: "KW", trackingUrl: "https://www.kuwaitairways.com/cargo/tracking?awb={awb}" },
  "230": { prefix: "230", iata: "CM", name: "Compania Panamena de Aviacion (COPA)",            nameKo: "코파 항공",            country: "PA", trackingUrl: "https://www.copaair.com/en/cargo/tracking?awb={awb}" },
  "232": { prefix: "232", iata: "MH", name: "Malaysia Airlines Berhad",                        nameKo: "말레이시아 항공",      country: "MY", trackingUrl: "https://www.malaysiaairlines.com/en/Cargo?awb={awb}" },
  "235": { prefix: "235", iata: "TK", name: "Turkish Airlines Inc.",                           nameKo: "터키항공",             country: "TR", trackingUrl: "https://www.turkishcargo.com.tr/en/track-my-shipment?awbNo={awb}" },
  "292": { prefix: "292", iata: "WG", name: "Sunwing Airlines Inc.",                           nameKo: "선윙 항공",            country: "CA", trackingUrl: "" },
  "297": { prefix: "297", iata: "CI", name: "China Airlines Ltd.",                             nameKo: "중화항공",             country: "TW", trackingUrl: "https://www.cargo.china-airlines.com/ci/en/shipment_tracking.aspx?awb={awb}" },
  "328": { prefix: "328", iata: "DY", name: "Norwegian Air Shuttle A.S.A.",                    nameKo: "노르웨지안 에어",      country: "NO", trackingUrl: "" },
  "356": { prefix: "356", iata: "C8", name: "Cargolux Italia S.p.A.",                          nameKo: "카고룩스 이탈리아",    country: "IT", trackingUrl: "" },
  "369": { prefix: "369", iata: "5Y", name: "Atlas Air, Inc.",                                 nameKo: "아틀라스 에어",        country: "US", trackingUrl: "https://www.atlasair.com/cargo/tracking?awb={awb}" },
  "403": { prefix: "403", iata: "PO", name: "Polar Air Cargo Worldwide, Inc.",                 nameKo: "폴라 에어 카고",       country: "US", trackingUrl: "" },
  "489": { prefix: "489", iata: "W8", name: "Cargojet Airways Ltd.",                           nameKo: "카고젯",               country: "CA", trackingUrl: "https://www.cargojet.com/tracking?awb={awb}" },
  "501": { prefix: "501", iata: "7L", name: "Silk Way West Airlines LLC",                      nameKo: "실크웨이 웨스트",      country: "AZ", trackingUrl: "" },
  "512": { prefix: "512", iata: "RJ", name: "Royal Jordanian",                                 nameKo: "로얄 요르다니안",      country: "JO", trackingUrl: "https://www.rj.com/en/cargo/tracking?awb={awb}" },
  "549": { prefix: "549", iata: "M3", name: "ABSA - LATAM Cargo Brasil",                       nameKo: "라탐 카고 브라질",     country: "BR", trackingUrl: "" },
  "555": { prefix: "555", iata: "SU", name: "PJSC Aeroflot",                                   nameKo: "아에로플로트",         country: "RU", trackingUrl: "https://www.aeroflot.ru/ru-en/cargo/tracking?awb={awb}" },
  "580": { prefix: "580", iata: "RU", name: "AirBridgeCargo Airlines LLC",                     nameKo: "에어브릿지카고",       country: "RU", trackingUrl: "" },
  "603": { prefix: "603", iata: "UL", name: "SriLankan Airlines Limited",                      nameKo: "스리랑카 항공",        country: "LK", trackingUrl: "https://www.srilankan.com/en_uk/cargo/tracking?awb={awb}" },
  "607": { prefix: "607", iata: "EY", name: "Etihad Airways",                                  nameKo: "에티하드 항공",        country: "AE", trackingUrl: "https://etihadcargo.com/en/tools/shipment-tracking?awb={awb}" },
  "615": { prefix: "615", iata: "QY", name: "European Air Transport Leipzig (DHL)",            nameKo: "DHL 에어 라이프치히",  country: "DE", trackingUrl: "https://www.dhl.com/en/express/tracking.html?AWB={awb}" },
  "618": { prefix: "618", iata: "SQ", name: "Singapore Airlines Limited",                      nameKo: "싱가포르 항공",        country: "SG", trackingUrl: "https://www.siacargo.com/tracking/tracking_enquiry.asp?awb={awb}" },
  "695": { prefix: "695", iata: "BR", name: "EVA Airways Corporation",                         nameKo: "에바항공",             country: "TW", trackingUrl: "https://www.evaair.com/en-global/cargo/tracking/?awb={awb}" },
  "700": { prefix: "700", iata: "5C", name: "C.A.L. Cargo Airlines Ltd.",                      nameKo: "CAL 카고",             country: "IL", trackingUrl: "" },
  "706": { prefix: "706", iata: "KQ", name: "Kenya Airways",                                   nameKo: "케냐 항공",            country: "KE", trackingUrl: "https://www.kenya-airways.com/en/cargo/tracking?awb={awb}" },
  "724": { prefix: "724", iata: "LX", name: "SWISS International Air Lines Ltd",               nameKo: "스위스 국제항공",      country: "CH", trackingUrl: "https://www.swiss.com/en/cargo/track?awb={awb}" },
  "756": { prefix: "756", iata: "3V", name: "ASL Airlines Belgium",                            nameKo: "ASL 항공 벨기에",      country: "BE", trackingUrl: "" },
  "784": { prefix: "784", iata: "CZ", name: "China Southern Airlines",                         nameKo: "중국남방항공",         country: "CN", trackingUrl: "https://global.csair.com/en-US/cargo/tracking?awb={awb}" },
  "805": { prefix: "805", iata: "SJ", name: "Mercury Air Cargo, Inc.",                         nameKo: "머큐리 에어 카고",     country: "US", trackingUrl: "" },
  "843": { prefix: "843", iata: "D7", name: "AirAsia X Berhad",                                nameKo: "에어아시아 X",         country: "MY", trackingUrl: "" },
  "851": { prefix: "851", iata: "HX", name: "Hong Kong Airlines Limited",                      nameKo: "홍콩 항공",            country: "HK", trackingUrl: "" },
  "865": { prefix: "865", iata: "M4", name: "Aerotransportes Mas de Carga S.A. (Masair)",      nameKo: "마사이르",             country: "MX", trackingUrl: "" },
  "871": { prefix: "871", iata: "Y8", name: "Suparna Airlines Co., Ltd.",                      nameKo: "수파르나 항공",        country: "CN", trackingUrl: "" },
  "880": { prefix: "880", iata: "HU", name: "Hainan Airlines Holding Company Limited",         nameKo: "하이난 항공",          country: "CN", trackingUrl: "" },
  "932": { prefix: "932", iata: "VS", name: "Virgin Atlantic Airways Limited",                  nameKo: "버진 애틀랜틱",        country: "GB", trackingUrl: "https://www.virginatlantic.com/en/gb/flying-with-us/cargo.html?awb={awb}" },
  "933": { prefix: "933", iata: "KZ", name: "Nippon Cargo Airlines",                           nameKo: "닛폰 카고 항공",       country: "JP", trackingUrl: "https://www.nca.aero/cargo/tracking?awb={awb}" },
  "988": { prefix: "988", iata: "OZ", name: "Asiana Airlines Inc.",                            nameKo: "아시아나 항공",        country: "KR", trackingUrl: "https://cargo.flyasiana.com/m/en/public/tracking?awbNo={awb}" },
  "992": { prefix: "992", iata: "D0", name: "DHL Aero Expreso S.A.",                           nameKo: "DHL 에어로 익스프레소", country: "PA", trackingUrl: "https://www.dhl.com/en/express/tracking.html?AWB={awb}" },
  "996": { prefix: "996", iata: "UX", name: "Air Europa Lineas Aereas, S.A.",                  nameKo: "에어 유로파",          country: "ES", trackingUrl: "" },
  "999": { prefix: "999", iata: "CA", name: "Air China LTD",                                   nameKo: "에어차이나",           country: "CN", trackingUrl: "https://www.aircargochina.com/cn/en/tracking/?awb={awb}" },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** MAWB 번호에서 3자리 prefix 추출 (예: "098-30994666" → "098") */
export function extractAWBPrefix(awbNumber: string): string {
  const clean = awbNumber.replace(/\D/g, "");
  return clean.substring(0, 3);
}

/** MAWB prefix로 항공사 조회 */
export function lookupAirline(awbNumber: string): AirlineInfo | null {
  const prefix = extractAWBPrefix(awbNumber);
  return AWB_PREFIXES[prefix] ?? null;
}

/** tracking URL의 {awb} 치환 */
export function buildTrackingUrl(airline: AirlineInfo, awbNumber: string): string {
  if (!airline.trackingUrl) return "";
  return airline.trackingUrl.replace("{awb}", encodeURIComponent(awbNumber));
}

/** FlightRadar24 딥링크 (편명 기반: "KE659" → flightradar24.com/data/flights/ke659) */
export function buildFR24Url(flightNumber: string): string {
  const normalized = flightNumber.replace(/\s+/g, "").toLowerCase();
  return `https://www.flightradar24.com/data/flights/${normalized}`;
}
