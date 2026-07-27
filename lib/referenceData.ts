// ─── IATA Airline Codes (2-letter) ───────────────────────────────────────────
// Source: IATA official code directory (https://www.iata.org/en/publications/directories/code-search/)

export interface Airline {
  code: string;       // IATA 2-letter
  name: string;
  country: string;
}

export const AIRLINES: Airline[] = [
  // 한국
  { code: "KE", name: "Korean Air",             country: "KR" },
  { code: "OZ", name: "Asiana Airlines",         country: "KR" },
  { code: "7C", name: "Jeju Air",                country: "KR" },
  { code: "LJ", name: "Jin Air",                 country: "KR" },
  { code: "BX", name: "Air Busan",               country: "KR" },
  { code: "RS", name: "Air Seoul",               country: "KR" },
  // 일본
  { code: "JL", name: "Japan Airlines",          country: "JP" },
  { code: "NH", name: "All Nippon Airways (ANA)",country: "JP" },
  { code: "JW", name: "Vanilla Air",             country: "JP" },
  { code: "MM", name: "Peach Aviation",          country: "JP" },
  // 중국
  { code: "CA", name: "Air China",               country: "CN" },
  { code: "MU", name: "China Eastern Airlines",  country: "CN" },
  { code: "CZ", name: "China Southern Airlines", country: "CN" },
  { code: "HO", name: "Juneyao Airlines",        country: "CN" },
  { code: "3U", name: "Sichuan Airlines",        country: "CN" },
  { code: "HU", name: "Hainan Airlines",         country: "CN" },
  // 동남아
  { code: "SQ", name: "Singapore Airlines",      country: "SG" },
  { code: "MI", name: "SilkAir",                 country: "SG" },
  { code: "TG", name: "Thai Airways",            country: "TH" },
  { code: "FD", name: "Thai AirAsia",            country: "TH" },
  { code: "VN", name: "Vietnam Airlines",        country: "VN" },
  { code: "VJ", name: "VietJet Air",             country: "VN" },
  { code: "PR", name: "Philippine Airlines",     country: "PH" },
  { code: "Z2", name: "AirAsia Philippines",     country: "PH" },
  { code: "MH", name: "Malaysia Airlines",       country: "MY" },
  { code: "AK", name: "AirAsia",                 country: "MY" },
  { code: "GA", name: "Garuda Indonesia",        country: "ID" },
  { code: "JT", name: "Lion Air",                country: "ID" },
  // 홍콩·대만
  { code: "CX", name: "Cathay Pacific",          country: "HK" },
  { code: "KA", name: "Cathay Dragon",           country: "HK" },
  { code: "BR", name: "EVA Air",                 country: "TW" },
  { code: "CI", name: "China Airlines",          country: "TW" },
  // 중동
  { code: "EK", name: "Emirates",                country: "AE" },
  { code: "EY", name: "Etihad Airways",          country: "AE" },
  { code: "FZ", name: "flydubai",                country: "AE" },
  { code: "QR", name: "Qatar Airways",           country: "QA" },
  { code: "SV", name: "Saudia",                  country: "SA" },
  { code: "GF", name: "Gulf Air",                country: "BH" },
  { code: "WY", name: "Oman Air",                country: "OM" },
  // 인도
  { code: "AI", name: "Air India",               country: "IN" },
  { code: "6E", name: "IndiGo",                  country: "IN" },
  // 유럽
  { code: "LH", name: "Lufthansa",               country: "DE" },
  { code: "LX", name: "Swiss International",     country: "CH" },
  { code: "OS", name: "Austrian Airlines",       country: "AT" },
  { code: "SN", name: "Brussels Airlines",       country: "BE" },
  { code: "AF", name: "Air France",              country: "FR" },
  { code: "KL", name: "KLM Royal Dutch Airlines",country: "NL" },
  { code: "BA", name: "British Airways",         country: "GB" },
  { code: "VS", name: "Virgin Atlantic",         country: "GB" },
  { code: "IB", name: "Iberia",                  country: "ES" },
  { code: "VY", name: "Vueling Airlines",        country: "ES" },
  { code: "AZ", name: "ITA Airways",             country: "IT" },
  { code: "SK", name: "Scandinavian Airlines",   country: "SE" },
  { code: "AY", name: "Finnair",                 country: "FI" },
  { code: "TK", name: "Turkish Airlines",        country: "TR" },
  { code: "RO", name: "TAROM",                   country: "RO" },
  { code: "LO", name: "LOT Polish Airlines",     country: "PL" },
  { code: "OK", name: "Czech Airlines",          country: "CZ" },
  { code: "SU", name: "Aeroflot",                country: "RU" },
  { code: "FR", name: "Ryanair",                 country: "IE" },
  { code: "U2", name: "easyJet",                 country: "GB" },
  { code: "W6", name: "Wizz Air",                country: "HU" },
  // 북미
  { code: "AA", name: "American Airlines",       country: "US" },
  { code: "UA", name: "United Airlines",         country: "US" },
  { code: "DL", name: "Delta Air Lines",         country: "US" },
  { code: "WN", name: "Southwest Airlines",      country: "US" },
  { code: "B6", name: "JetBlue Airways",         country: "US" },
  { code: "AS", name: "Alaska Airlines",         country: "US" },
  { code: "AC", name: "Air Canada",              country: "CA" },
  // 오세아니아
  { code: "QF", name: "Qantas",                  country: "AU" },
  { code: "VA", name: "Virgin Australia",        country: "AU" },
  { code: "NZ", name: "Air New Zealand",         country: "NZ" },
  // 화물 전문
  { code: "5X", name: "UPS Airlines",            country: "US" },
  { code: "FX", name: "FedEx Express",           country: "US" },
  { code: "QY", name: "European Air Transport",  country: "BE" },
  { code: "CV", name: "Cargolux",                country: "LU" },
  { code: "K5", name: "Silverstone Air",         country: "KE" },
  { code: "PO", name: "Polar Air Cargo",         country: "US" },
  { code: "GT", name: "Air Guilin",              country: "CN" },
];

// ─── IATA Airport Codes (3-letter) ───────────────────────────────────────────

export interface Airport {
  code: string;       // IATA 3-letter
  name: string;
  city: string;
  country: string;
}

export const AIRPORTS: Airport[] = [
  // 한국
  { code: "ICN", name: "Incheon International Airport",    city: "Seoul",          country: "KR" },
  { code: "GMP", name: "Gimpo International Airport",      city: "Seoul",          country: "KR" },
  { code: "PUS", name: "Gimhae International Airport",     city: "Busan",          country: "KR" },
  { code: "CJU", name: "Jeju International Airport",       city: "Jeju",           country: "KR" },
  // 일본
  { code: "NRT", name: "Narita International Airport",     city: "Tokyo",          country: "JP" },
  { code: "HND", name: "Haneda Airport",                   city: "Tokyo",          country: "JP" },
  { code: "KIX", name: "Kansai International Airport",     city: "Osaka",          country: "JP" },
  { code: "NGO", name: "Chubu Centrair International",     city: "Nagoya",         country: "JP" },
  { code: "CTS", name: "New Chitose Airport",              city: "Sapporo",        country: "JP" },
  // 중국
  { code: "PEK", name: "Beijing Capital International",    city: "Beijing",        country: "CN" },
  { code: "PKX", name: "Beijing Daxing International",     city: "Beijing",        country: "CN" },
  { code: "PVG", name: "Shanghai Pudong International",    city: "Shanghai",       country: "CN" },
  { code: "SHA", name: "Shanghai Hongqiao International",  city: "Shanghai",       country: "CN" },
  { code: "CAN", name: "Guangzhou Baiyun International",   city: "Guangzhou",      country: "CN" },
  { code: "CTU", name: "Chengdu Tianfu International",     city: "Chengdu",        country: "CN" },
  { code: "SZX", name: "Shenzhen Bao'an International",    city: "Shenzhen",       country: "CN" },
  { code: "XIY", name: "Xi'an Xianyang International",     city: "Xi'an",          country: "CN" },
  // 홍콩·대만
  { code: "HKG", name: "Hong Kong International Airport",  city: "Hong Kong",      country: "HK" },
  { code: "TPE", name: "Taiwan Taoyuan International",     city: "Taipei",         country: "TW" },
  { code: "KHH", name: "Kaohsiung International Airport",  city: "Kaohsiung",      country: "TW" },
  // 동남아
  { code: "SIN", name: "Singapore Changi Airport",         city: "Singapore",      country: "SG" },
  { code: "BKK", name: "Suvarnabhumi Airport",             city: "Bangkok",        country: "TH" },
  { code: "DMK", name: "Don Mueang International",         city: "Bangkok",        country: "TH" },
  { code: "KUL", name: "Kuala Lumpur International",       city: "Kuala Lumpur",   country: "MY" },
  { code: "CGK", name: "Soekarno-Hatta International",     city: "Jakarta",        country: "ID" },
  { code: "MNL", name: "Ninoy Aquino International",       city: "Manila",         country: "PH" },
  { code: "SGN", name: "Tan Son Nhat International",       city: "Ho Chi Minh",    country: "VN" },
  { code: "HAN", name: "Noi Bai International Airport",    city: "Hanoi",          country: "VN" },
  // 인도
  { code: "DEL", name: "Indira Gandhi International",      city: "New Delhi",      country: "IN" },
  { code: "BOM", name: "Chhatrapati Shivaji International",city: "Mumbai",         country: "IN" },
  // 중동
  { code: "DXB", name: "Dubai International Airport",      city: "Dubai",          country: "AE" },
  { code: "AUH", name: "Abu Dhabi International Airport",  city: "Abu Dhabi",      country: "AE" },
  { code: "DOH", name: "Hamad International Airport",      city: "Doha",           country: "QA" },
  { code: "RUH", name: "King Khalid International",        city: "Riyadh",         country: "SA" },
  // 유럽
  { code: "FRA", name: "Frankfurt Airport",                city: "Frankfurt",      country: "DE" },
  { code: "MUC", name: "Munich Airport",                   city: "Munich",         country: "DE" },
  { code: "CDG", name: "Charles de Gaulle Airport",        city: "Paris",          country: "FR" },
  { code: "ORY", name: "Paris Orly Airport",               city: "Paris",          country: "FR" },
  { code: "LHR", name: "Heathrow Airport",                 city: "London",         country: "GB" },
  { code: "LGW", name: "Gatwick Airport",                  city: "London",         country: "GB" },
  { code: "STN", name: "Stansted Airport",                 city: "London",         country: "GB" },
  { code: "AMS", name: "Amsterdam Schiphol Airport",       city: "Amsterdam",      country: "NL" },
  { code: "BRU", name: "Brussels Airport",                 city: "Brussels",       country: "BE" },
  { code: "ZRH", name: "Zurich Airport",                   city: "Zurich",         country: "CH" },
  { code: "VIE", name: "Vienna International Airport",     city: "Vienna",         country: "AT" },
  { code: "MAD", name: "Adolfo Suárez Madrid–Barajas",     city: "Madrid",         country: "ES" },
  { code: "BCN", name: "Barcelona El Prat Airport",        city: "Barcelona",      country: "ES" },
  { code: "FCO", name: "Leonardo da Vinci International",  city: "Rome",           country: "IT" },
  { code: "MXP", name: "Milan Malpensa Airport",           city: "Milan",          country: "IT" },
  { code: "CPH", name: "Copenhagen Airport",               city: "Copenhagen",     country: "DK" },
  { code: "OSL", name: "Oslo Gardermoen Airport",          city: "Oslo",           country: "NO" },
  { code: "ARN", name: "Stockholm Arlanda Airport",        city: "Stockholm",      country: "SE" },
  { code: "HEL", name: "Helsinki-Vantaa Airport",          city: "Helsinki",       country: "FI" },
  { code: "IST", name: "Istanbul Airport",                 city: "Istanbul",       country: "TR" },
  { code: "WAW", name: "Warsaw Chopin Airport",            city: "Warsaw",         country: "PL" },
  { code: "PRG", name: "Václav Havel Airport Prague",      city: "Prague",         country: "CZ" },
  { code: "LGG", name: "Liège Airport",                    city: "Liège",          country: "BE" },
  // 북미
  { code: "JFK", name: "John F. Kennedy International",   city: "New York",       country: "US" },
  { code: "EWR", name: "Newark Liberty International",    city: "Newark",         country: "US" },
  { code: "LAX", name: "Los Angeles International",       city: "Los Angeles",    country: "US" },
  { code: "ORD", name: "O'Hare International Airport",    city: "Chicago",        country: "US" },
  { code: "ATL", name: "Hartsfield–Jackson Atlanta Intl", city: "Atlanta",        country: "US" },
  { code: "DFW", name: "Dallas/Fort Worth International", city: "Dallas",         country: "US" },
  { code: "MIA", name: "Miami International Airport",     city: "Miami",          country: "US" },
  { code: "SFO", name: "San Francisco International",     city: "San Francisco",  country: "US" },
  { code: "SEA", name: "Seattle-Tacoma International",    city: "Seattle",        country: "US" },
  { code: "ANC", name: "Ted Stevens Anchorage Intl",      city: "Anchorage",      country: "US" },
  { code: "YYZ", name: "Toronto Pearson International",   city: "Toronto",        country: "CA" },
  { code: "YVR", name: "Vancouver International Airport", city: "Vancouver",      country: "CA" },
  // 오세아니아
  { code: "SYD", name: "Kingsford Smith Airport",         city: "Sydney",         country: "AU" },
  { code: "MEL", name: "Melbourne Airport",               city: "Melbourne",      country: "AU" },
  { code: "AKL", name: "Auckland Airport",                city: "Auckland",       country: "NZ" },
];

// ─── 항구 코드 (Seaport UN/LOCODE) ───────────────────────────────────────────

export interface SeaPort {
  code: string;       // UN/LOCODE (5자리: 국가2 + 항구3)
  name: string;
  city: string;
  country: string;
}

export const SEA_PORTS: SeaPort[] = [
  // 한국
  { code: "KRPUS", name: "Port of Busan",              city: "Busan",           country: "KR" },
  { code: "KRINC", name: "Port of Incheon",            city: "Incheon",         country: "KR" },
  { code: "KRKWJ", name: "Port of Kwangyang",          city: "Gwangyang",       country: "KR" },
  { code: "KRULP", name: "Port of Ulsan",              city: "Ulsan",           country: "KR" },
  { code: "KRPOK", name: "Port of Pohang",             city: "Pohang",          country: "KR" },
  // 중국
  { code: "CNSGH", name: "Port of Shanghai",           city: "Shanghai",        country: "CN" },
  { code: "CNNGB", name: "Port of Ningbo-Zhoushan",    city: "Ningbo",          country: "CN" },
  { code: "CNSZX", name: "Port of Shenzhen",           city: "Shenzhen",        country: "CN" },
  { code: "CNQIN", name: "Port of Qingdao",            city: "Qingdao",         country: "CN" },
  { code: "CNTXG", name: "Port of Tianjin",            city: "Tianjin",         country: "CN" },
  { code: "CNGZU", name: "Port of Guangzhou",          city: "Guangzhou",       country: "CN" },
  { code: "CNXMN", name: "Port of Xiamen",             city: "Xiamen",          country: "CN" },
  { code: "CNDLC", name: "Port of Dalian",             city: "Dalian",          country: "CN" },
  { code: "CNLYG", name: "Port of Lianyungang",        city: "Lianyungang",     country: "CN" },
  // 홍콩
  { code: "HKHKG", name: "Port of Hong Kong",          city: "Hong Kong",       country: "HK" },
  // 대만
  { code: "TWKHH", name: "Port of Kaohsiung",          city: "Kaohsiung",       country: "TW" },
  { code: "TWTPE", name: "Port of Taipei (Keelung)",   city: "Keelung",         country: "TW" },
  { code: "TWTXG", name: "Port of Taichung",           city: "Taichung",        country: "TW" },
  // 일본
  { code: "JPYOK", name: "Port of Yokohama",           city: "Yokohama",        country: "JP" },
  { code: "JPTYO", name: "Port of Tokyo",              city: "Tokyo",           country: "JP" },
  { code: "JPOSA", name: "Port of Osaka",              city: "Osaka",           country: "JP" },
  { code: "JPNGO", name: "Port of Nagoya",             city: "Nagoya",          country: "JP" },
  { code: "JPKOB", name: "Port of Kobe",               city: "Kobe",            country: "JP" },
  // 동남아
  { code: "SGSIN", name: "Port of Singapore",          city: "Singapore",       country: "SG" },
  { code: "MYPKG", name: "Port Klang",                 city: "Klang",           country: "MY" },
  { code: "MYTPP", name: "Tanjung Pelepas",            city: "Tanjung Pelepas",  country: "MY" },
  { code: "THBKK", name: "Laem Chabang",               city: "Laem Chabang",    country: "TH" },
  { code: "VNSGN", name: "Port of Ho Chi Minh",        city: "Ho Chi Minh",     country: "VN" },
  { code: "PHMNL", name: "Port of Manila",             city: "Manila",          country: "PH" },
  { code: "IDJKT", name: "Tanjung Priok",              city: "Jakarta",         country: "ID" },
  // 인도
  { code: "INNSA", name: "Nhava Sheva (JNPT)",         city: "Mumbai",          country: "IN" },
  { code: "INMAA", name: "Chennai Port",               city: "Chennai",         country: "IN" },
  // 중동
  { code: "AEJEA", name: "Jebel Ali Port",             city: "Dubai",           country: "AE" },
  // 유럽
  { code: "NLRTM", name: "Port of Rotterdam",          city: "Rotterdam",       country: "NL" },
  { code: "DEHAM", name: "Port of Hamburg",            city: "Hamburg",         country: "DE" },
  { code: "BEANR", name: "Port of Antwerp",            city: "Antwerp",         country: "BE" },
  { code: "GBFXT", name: "Port of Felixstowe",         city: "Felixstowe",      country: "GB" },
  // 미주
  { code: "USLAX", name: "Port of Los Angeles",        city: "Los Angeles",     country: "US" },
  { code: "USLGB", name: "Port of Long Beach",         city: "Long Beach",      country: "US" },
  { code: "USNYC", name: "Port of New York",           city: "New York",        country: "US" },
  { code: "USSAV", name: "Port of Savannah",           city: "Savannah",        country: "US" },
];


// --- 선사 코드 (Shipping Lines) ---

export interface ShippingLine {
  code: string;
  name: string;
  country: string;
  alliance?: string;
}

export const SHIPPING_LINES: ShippingLine[] = [
  // 2M Alliance
  { code: "MSC",  name: "Mediterranean Shipping Company",  country: "CH", alliance: "2M" },
  { code: "MAE",  name: "Maersk Line",                     country: "DK", alliance: "2M" },
  // Ocean Alliance
  { code: "CMA",  name: "CMA CGM",                         country: "FR", alliance: "Ocean" },
  { code: "EMC",  name: "Evergreen Marine Corporation",     country: "TW", alliance: "Ocean" },
  { code: "COSCo",name: "COSCO Shipping Lines",             country: "CN", alliance: "Ocean" },
  { code: "OOL",  name: "OOCL (Orient Overseas Container Line)", country: "HK", alliance: "Ocean" },
  // THE Alliance
  { code: "HMM",  name: "HMM (Hyundai Merchant Marine)",   country: "KR", alliance: "THE" },
  { code: "HLC",  name: "Hapag-Lloyd",                     country: "DE", alliance: "THE" },
  { code: "ONE",  name: "Ocean Network Express",            country: "SG", alliance: "THE" },
  { code: "YML",  name: "Yang Ming Marine Transport",       country: "TW", alliance: "THE" },
  { code: "ZIM",  name: "ZIM Integrated Shipping",          country: "IL", alliance: "-" },
  { code: "PIL",  name: "Pacific International Lines",      country: "SG", alliance: "-" },
  { code: "WHL",  name: "Wan Hai Lines",                    country: "TW", alliance: "-" },
  { code: "NSC",  name: "Namsung Shipping",                 country: "KR", alliance: "-" },
  { code: "KMT",  name: "Korea Marine Transport (KMTC)",    country: "KR", alliance: "-" },
  { code: "SIL",  name: "Sinokor Merchant Marine",          country: "KR", alliance: "-" },
  { code: "POS",  name: "Pan Ocean Co.",                    country: "KR", alliance: "-" },
  { code: "HRS",  name: "Heung-A Shipping",                 country: "KR", alliance: "-" },
];
