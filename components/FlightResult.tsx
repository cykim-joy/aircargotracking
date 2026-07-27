"use client";

import type { FlightTrackingResponse } from "@/lib/types";

function Badge({ status, isOnGround }: { status: string; isOnGround: boolean }) {
  if (status === "IN_AIR")
    return <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-sky-100 text-sky-700"><span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />In Air</span>;
  if (status === "ON_GROUND" || isOnGround)
    return <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600"><span className="w-2 h-2 rounded-full bg-slate-400" />On Ground</span>;
  if (status === "SCHEDULED")
    return <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-700"><span className="w-2 h-2 rounded-full bg-amber-400" />Scheduled</span>;
  if (status === "LANDED")
    return <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-green-100 text-green-700"><span className="w-2 h-2 rounded-full bg-green-500" />Landed</span>;
  return <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-500"><span className="w-2 h-2 rounded-full bg-gray-400" />Unknown</span>;
}

function InfoCard({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-4">
      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-sm font-bold text-slate-800 font-mono">{value ?? "\u2014"}</p>
    </div>
  );
}

// Parse ISO string as local airport time (ignore timezone offset).
// Aviationstack free plan reports local time with wrong +00:00 tag,
// so we extract HH:MM directly to match what FR24 shows.
function parseAsLocalTime(iso: string): { time: string; date: string } | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const day = m[3], mon = months[parseInt(m[2], 10) - 1];
  const hh = m[4], mm = m[5];
  const h = parseInt(hh, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return { time: `${String(h12).padStart(2, "0")}:${mm} ${ampm}`, date: `${day} ${mon}` };
}

function TimeCard({ label, iso }: { label: string; iso: string | null }) {
  if (!iso) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-4">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-1">{label}</p>
        <p className="text-sm font-bold text-slate-400 font-mono">\u2014</p>
      </div>
    );
  }
  const parsed = parseAsLocalTime(iso);
  return (
    <div className="bg-sky-50 border border-sky-200 rounded-xl px-5 py-4">
      <p className="text-[10px] font-semibold text-sky-500 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-base font-bold text-sky-800 font-mono">{parsed ? parsed.time : iso}</p>
      <p className="text-xs text-sky-600 mt-0.5">{parsed ? parsed.date : ""}</p>
    </div>
  );
}

export default function FlightResult({ data }: { data: FlightTrackingResponse }) {
  const fr24Url = data.icaoCallsign
    ? "https://www.flightradar24.com/" + data.icaoCallsign
    : null;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-sky-900 text-white px-8 py-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-sky-200 uppercase tracking-widest mb-0.5">Flight</p>
          <h2 className="text-2xl font-bold tracking-wider font-mono">{data.flightNumber}</h2>
          {(data.airline || data.aircraftModel) && (
            <p className="text-sm text-sky-300 mt-0.5">
              {data.airline}
              {data.aircraftModel ? " \u00b7 " + data.aircraftModel : ""}
              {data.registration ? " \u00b7 " + data.registration : ""}
            </p>
          )}
        </div>
        <Badge status={data.status} isOnGround={data.isOnGround} />
      </div>

      <div className="p-8 space-y-6">

        {(data.originCode || data.destCode) && (
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Route</h3>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-3 text-center min-w-[120px]">
                <p className="text-xs text-slate-400 mb-0.5">Origin</p>
                <p className="text-lg font-bold font-mono text-slate-800">{data.originCode ?? "\u2014"}</p>
                {data.originName && <p className="text-xs text-slate-500 mt-0.5 max-w-[140px] truncate">{data.originName}</p>}
              </div>
              <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-3 text-center min-w-[120px]">
                <p className="text-xs text-slate-400 mb-0.5">Destination</p>
                <p className="text-lg font-bold font-mono text-slate-800">{data.destCode ?? "\u2014"}</p>
                {data.destName && <p className="text-xs text-slate-500 mt-0.5 max-w-[140px] truncate">{data.destName}</p>}
              </div>
            </div>
          </section>
        )}

        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Schedule</h3>
          <p className="text-[10px] text-slate-400 mb-2">Times shown in local airport time</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <TimeCard label="Actual Time of Departure (ATD)" iso={data.atd} />
            <TimeCard label="Estimated Time of Arrival (ETA)" iso={data.eta} />
          </div>
        </section>

        {fr24Url && (
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Live Position</h3>
            <a href={fr24Url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 px-4 py-2.5 rounded-lg transition-colors shadow-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              Check Current Position
            </a>
          </section>
        )}

        {(data.registration || data.aircraftModel) && (
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Aircraft</h3>
            <div className="grid grid-cols-2 gap-3">
              <InfoCard label="Registration" value={data.registration} />
              <InfoCard label="Aircraft Type" value={data.aircraftModel} />
            </div>
          </section>
        )}

        <p className="text-[10px] text-slate-400 text-right">
          Last updated: {new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(data.lastUpdated))}
          {" \u00b7 Source: Aviationstack"}
        </p>
      </div>
    </div>
  );
}
