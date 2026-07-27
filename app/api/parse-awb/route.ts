/**
 * POST /api/parse-awb
 * Body:    FormData { file: File (PDF) }
 * Returns: { awbNumber: string | null, flightNumber: string | null }
 *
 * Extracts AWB number and/or flight number from an Air Waybill PDF.
 * Handles FlateDecode-compressed content streams (most modern PDFs).
 */

import { NextRequest, NextResponse } from "next/server";
import zlib from "zlib";

// AWB check digit validation (modulo-7)
function isValidAwbCheckDigit(digits: string): boolean {
  if (digits.length !== 11) return false;
  const body = parseInt(digits.slice(0, 10), 10);
  const check = parseInt(digits[10], 10);
  return body % 7 === check;
}

// Extract parenthesis-encoded and hex-encoded strings from a raw PDF block
function extractStringsFromRaw(raw: string): string[] {
  const chunks: string[] = [];

  // Parenthesis-encoded strings: (text)
  const parenRe = /\(([^)\\]{1,300}(?:\\.[^)\\]{0,300})*)\)/g;
  let m: RegExpExecArray | null;
  while ((m = parenRe.exec(raw)) !== null) {
    const decoded = m[1]
      .replace(/\\n/g, " ")
      .replace(/\\r/g, " ")
      .replace(/\\t/g, " ")
      .replace(/\\\\/g, "\\")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")");
    chunks.push(decoded);
  }

  // Hex-encoded strings: <4b45303031>
  const hexRe = /<([0-9A-Fa-f]{4,})>/g;
  while ((m = hexRe.exec(raw)) !== null) {
    const hex = m[1];
    let decoded = "";
    if (hex.length % 4 === 0) {
      for (let i = 0; i < hex.length; i += 4) {
        const code = (parseInt(hex.slice(i, i + 2), 16) << 8) | parseInt(hex.slice(i + 2, i + 4), 16);
        if (code >= 32) decoded += String.fromCharCode(code);
      }
    } else {
      for (let i = 0; i < hex.length; i += 2) {
        const code = parseInt(hex.slice(i, i + 2), 16);
        if (code >= 32) decoded += String.fromCharCode(code);
      }
    }
    if (decoded.trim()) chunks.push(decoded);
  }

  return chunks;
}

/**
 * Extract all readable text from a PDF buffer.
 * Tries FlateDecode decompression on each content stream first,
 * then falls back to scanning the raw binary for uncompressed strings.
 */
function extractTextFromBuffer(buf: Buffer): string {
  const raw = buf.toString("latin1");
  const chunks: string[] = [];

  // Pass 1: decompress FlateDecode streams
  const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let sm: RegExpExecArray | null;
  while ((sm = streamRe.exec(raw)) !== null) {
    try {
      const compressed = Buffer.from(sm[1], "latin1");
      const decompressed = zlib.inflateSync(compressed).toString("latin1");
      chunks.push(...extractStringsFromRaw(decompressed));
    } catch {
      // Not a zlib stream; skip
    }
  }

  // Pass 2: plain uncompressed strings in the raw binary
  chunks.push(...extractStringsFromRaw(raw));

  return chunks.join(" ");
}

// Known IATA AWB prefix ranges
const KNOWN_PREFIXES = new Set([
  "001","002","004","005","006","009","011","012","013","014","016","017",
  "018","019","020","021","022","023","024","025","026","027","031","032",
  "037","040","042","043","044","050","055","057","058","061","062","063",
  "070","071","072","073","074","075","076","077","078","079","080","081",
  "082","083","084","086","088","089","091","095","096","097","098","099",
  "100","101","102","103","104","106","107","108","109","110","111","112",
  "116","117","118","119","120","121","122","123","124","125","126","129",
  "130","131","132","134","135","139","140","141","145","146","147","148",
  "149","150","155","157","160","161","162","163","168","169","170","172",
  "173","174","175","176","177","180","182","183","185","188","190","191",
  "195","199","200","201","202","203","204","205","206","208","209","210",
  "213","214","217","218","219","220","221","222","223","224","226","228",
  "229","230","231","232","233","234","235","236","237","238","239","240",
  "243","246","247","248","250","255","256","257","260","261","265","266",
  "268","270","272","279","280","281","285","290","295","298","299","300",
  "302","305","306","310","315","316","318","320","325","328","330","332",
  "335","336","337","338","340","341","345","346","347","348","349","350",
  "351","355","357","360","361","362","363","365","368","369","370","372",
  "374","376","379","380","384","385","390","395","399","400","401","402",
  "403","404","405","406","407","408","409","410","412","413","414","418",
  "420","421","422","423","424","425","426","427","428","429","430","431",
  "432","433","434","435","436","437","438","439","440","445","450","455",
  "460","461","462","463","470","480","485","489","491","494","500","526",
  "527","530","531","535","537","540","545","547","549","555","557","558",
  "559","560","561","562","565","566","567","568","569","570","571","572",
  "573","574","575","577","578","579","580","581","582","583","584","585",
  "586","587","588","589","590","595","596","597","598","599","600","601",
  "602","603","604","605","606","607","608","609","610","611","612","613",
  "614","615","616","617","618","619","620","621","622","623","624","625",
  "626","627","628","629","630","631","632","633","634","635","636","637",
  "638","639","640","641","642","643","644","645","646","647","648","649",
  "650","651","652","653","654","655","656","657","658","659","660","661",
  "662","663","664","665","666","667","668","669","670","671","672","673",
  "674","675","676","677","678","679","680","681","682","683","684","685",
  "686","687","688","689","690","691","692","693","694","695","696","697",
  "698","699","700","701","702","703","704","705","706","707","708","709",
  "710","711","712","713","714","715","716","717","718","719","720","721",
  "722","723","724","725","726","727","728","729","730","731","732","733",
  "734","735","736","737","738","739","740","741","742","743","744","745",
  "746","747","748","749","750","755","780","785","796","800","820","850",
  "880","898","900","907","911","912","913","914","915","916","917","918",
  "919","920","921","922","923","924","925","930","931","932","933","934",
  "935","936","937","938","939","940","941","942","943","944","945","946",
  "947","948","949","950","951","952","953","954","955","956","957","958",
  "959","960","961","962","963","964","965","966","967","968","969","970",
  "971","972","973","974","975","976","977","978","979","980","981","982",
  "983","984","985","986","987","988","989","990","991","992","993","994",
  "995","996","997","998","999",
]);

function extractAwbNumber(text: string): string | null {
  // Strategy 1: keyword proximity
  const kwRe = /(?:air[\s-]*waybill|m\.?a\.?w\.?b\.?|awb|airwaybill)[\s\S]{0,40}?(\d{3})[\s-](\d{8})/gi;
  let m = kwRe.exec(text);
  if (m) return `${m[1]}-${m[2]}`;

  // Strategy 2: dash pattern XXX-XXXXXXXX with known prefix
  const dashRe = /\b(\d{3})-(\d{8})\b/g;
  while ((m = dashRe.exec(text)) !== null) {
    if (KNOWN_PREFIXES.has(m[1])) return `${m[1]}-${m[2]}`;
  }

  // Strategy 3: 11 consecutive digits with valid modulo-7 check digit
  const elevenRe = /\b(\d{11})\b/g;
  while ((m = elevenRe.exec(text)) !== null) {
    const digits = m[1];
    if (KNOWN_PREFIXES.has(digits.slice(0, 3)) && isValidAwbCheckDigit(digits)) {
      return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    }
  }

  // Strategy 4: relaxed -- any XXX-XXXXXXXX
  dashRe.lastIndex = 0;
  m = dashRe.exec(text);
  if (m) return `${m[1]}-${m[2]}`;

  return null;
}

const IATA_CODES = new Set([
  "KE","OZ","LJ","7C","BX","TW","RS","YP","ZE","RF",
  "AA","UA","DL","WN","B6","AS","NK","F9","G4","HA","SY",
  "BA","LH","AF","KL","LX","SK","OS","AY","DY","FR","EI","TP","VY",
  "EK","QR","EY","SV","GF","WY","RJ","TK",
  "SQ","MH","GA","PR","5J","TG","VN","VJ","DD","FD","PG","TR","AK","OD",
  "NH","JL","NU","MM","CI","BR","CX","CZ","MU","CA","FM","ZH","HO","BK",
  "AI","IX","SG","6E","G8","QP","IT","UL",
  "ET","MS","AT","SA","KQ","W3","DT","PW",
  "FX","5X","CV","IB","AZ","CJ","LO","OK","FB","BT","OU","JP",
  "QF","JQ","TT","VA","NZ","FJ",
]);

function extractFlightNumber(text: string): string | null {
  // Strategy 1: keyword proximity
  // Handles: "Requested Flight/Date AI313", "FLIGHT KE001", "FLT OZ 561", "편명: KE 001"
  const kwRe =
    /(?:requested\s+flight|flight(?:\/date)?(?:\s*no\.?)?|flt|\ud3b8\uba85|\ud56d\uacf5\ud3b8)[\s:/]*([A-Z]{2})\s*(\d{3,4}[A-Z]?)/gi;
  let m = kwRe.exec(text);
  if (m && IATA_CODES.has(m[1].toUpperCase())) return m[1].toUpperCase() + m[2];

  // Strategy 2: standalone IATA+number pattern
  const iataRe = /\b([A-Z]{2})\s*(\d{3,4})\b/g;
  while ((m = iataRe.exec(text)) !== null) {
    if (IATA_CODES.has(m[1])) return m[1] + m[2];
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ message: "\ud30c\uc77c\uc774 \uc5c6\uc2b5\ub2c8\ub2e4." }, { status: 400 });
    }

    const fname = file.name.toLowerCase();
    if (!fname.endsWith(".pdf") && file.type !== "application/pdf") {
      return NextResponse.json({ message: "PDF \ud30c\uc77c\ub9cc \uc9c0\uc6d0\ud569\ub2c8\ub2e4." }, { status: 400 });
    }

    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json(
        { message: "\ud30c\uc77c \ud06c\uae30\ub294 20MB \uc774\ud558\uc5ec\uc57c \ud569\ub2c8\ub2e4." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const pdfText = extractTextFromBuffer(buffer);

    const awbNumber = extractAwbNumber(pdfText);
    const flightNumber = extractFlightNumber(pdfText);

    return NextResponse.json({ awbNumber, flightNumber });
  } catch (err) {
    console.error("[/api/parse-awb]", err);
    return NextResponse.json(
      { message: "\ud30c\uc77c \ud30c\uc2f1\uc5d0 \uc2e4\ud328\ud588\uc2b5\ub2c8\ub2e4." },
      { status: 500 }
    );
  }
}
