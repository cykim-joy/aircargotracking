"use client";

import dynamic from "next/dynamic";
import type { AirTrackingResponse, AirStatus } from "@/lib/types";

const FlightMap = dynamic(() => import("@/components/FlightMap"), { ssr: false });

const STATUS_META: Record<AirStatus, { label: string; color: string; dot: string }> = {
  BOOKED:            { label: "Booked",           color: "bg-gray-100 text-gray-700",     dot: "bg-gray-400" },
  PICKED_UP:         { label: "Picked Up",         color: "bg-blue-100 text-blue-700",     dot: "bg-blue-500" },
  AT_ORIGIN:         { label: "At Origin",         color: "bg-indigo-100 text-indigo-700", dot: "bg-indigo-500" },
  DEPARTED:          { label: "Departed",          color: "bg-purple-100 text-purple-700", dot: "bg-purple-500" },
  IN_TRANSIT:        { label: "In Transit",        color: "bg-amber-100 text-amber-700",   dot: "bg-amber-500" },
  AT_HUB:            { label: "At Hub",            color: "bg-orange-100 text-orange-700", dot: "bg-orange-500" },
  ARRIVED:           { label: "Arrived",           color: "bg-teal-100 text-teal-700",     dot: "bg-teal-500" },
  CUSTOMS_CLEARANCE: { label: "Customs Clearance", color: "bg-cyan-100 text-cyan-700",     dot: "bg-cyan-500" },
  OUT_FOR_DELIVERY:  { label: "Out for Delivery",  color: "bg-lime-100 text-lime-700",     dot: "bg-lime-500" },
  DELIVERED:         { label: "Delivered",         color: "bg-green-100 text-green-700",   dot: "bg-green-500" },
};

function fmtDate(iso: string | null, fallback = "—") {
  if (!iso) return fallback;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZoneName: "short",
  }).format(new Date(iso));
}

function fmtShort(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));
}

function flag(cc: string) {
  return cc.toUpperCase().replace(/./g, (c) =>
    String.fromCodePoint(c.charCodeAt(0) + 127397)
  );
}

function InfoCard({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-4">
      <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-sm font-semibold text-slate-800 ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: AirStatus }) {
  const meta = STATUS_META[status] ?? { label: status, color: "bg-gray-100 text-gray-700", dot: "bg-gray-400" };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${meta.color}`}>
      <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

function ExternalButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 hover:text-sky-900 border border-sky-200 hover:border-sky-400 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-lg transition-colors"
    >
      {children}
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </a>
  );
}

export default function AirResult({ data }: { data: AirTrackingResponse }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="bg-sky-900 text-white px-8 py-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-sky-200 uppercase tracking-widest mb-0.5">Master Air Waybill (MAWB)</p>
          <h2 className="text-xl font-bold tracking-wider font-mono">{data.awbNumber}</h2>
        </div>
        <StatusBadge status={data.status} />
      </div>

      <div className="p-8 space-y-8">

        {/* Flight Map */}
        <FlightMap
          originCode={data.originCode || undefined}
          originName={data.originName || undefined}
          destCode={data.destCode || undefined}
          destName={data.destName || undefined}
        />

        {/* Airline ID card */}
        {data.airline && (
          <section className="bg-sky-50 border border-sky-200 rounded-xl px-6 py-4">
            <p className="text-xs font-semibold text-sky-500 uppercase tracking-widest mb-3">
              항공사 식별 (AWB Prefix {data.airline.prefix})
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <p className="text-lg font-bold text-sky-900">{data.airline.name}</p>
                <p className="text-sm text-sky-600 mt-0.5">
                  {flag(data.airline.country)} {data.airline.country}
                  {data.airline.iata ? ` · IATA: ${data.airline.iata}` : ""}
                </p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {data.airline.trackingUrl && (
                  <ExternalButton href={data.airline.trackingUrl}>
                    {data.airline.name} Tracking
                  </ExternalButton>
                )}
                {data.flightRadar24Url && (
                  <ExternalButton href={data.flightRadar24Url}>
                    FlightRadar24
                  </ExternalButton>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Route */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Route</h3>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-4 text-center min-w-[120px]">
              <p className="text-xs text-slate-400 mb-1">Origin</p>
              <p className="text-lg font-bold font-mono text-slate-800">{data.originCode || "—"}</p>
              <p className="text-xs text-slate-500 mt-0.5">{data.originName}</p>
            </div>
            <div className="text-2xl text-slate-300">→</div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-4 text-center min-w-[120px]">
              <p className="text-xs text-slate-400 mb-1">Destination</p>
              <p className="text-lg font-bold font-mono text-slate-800">{data.destCode || "—"}</p>
              <p className="text-xs text-slate-500 mt-0.5">{data.destName}</p>
            </div>
          </div>
        </section>

        {/* Schedule */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Schedule</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <InfoCard label="ETD" value={fmtDate(data.etd)} />
            <InfoCard label="ATD" value={fmtDate(data.atd)} />
            <InfoCard label="ETA" value={fmtDate(data.eta)} />
            <InfoCard label="ATA" value={fmtDate(data.ata)} />
          </div>
        </section>

        {/* Cargo */}
        <section>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Cargo</h3>
          <div className="grid grid-cols-3 gap-3">
            <InfoCard label="Pieces" value={data.pieces ? `${data.pieces} pcs` : "—"} />
            <InfoCard label="Weight" value={data.weightKg ? `${data.weightKg.toLocaleString()} kg` : "—"} />
            <InfoCard label="Chargeable Weight" value={data.chargeableWeightKg ? `${data.chargeableWeightKg.toLocaleString()} kg` : "—"} />
          </div>
        </section>

        {/* Event history */}
        {data.events.length > 0 && (
          <section>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
              Tracking History ({data.events.length})
            </h3>
            <div className="relative pl-4 border-l-2 border-slate-200 space-y-4">
              {data.events.map((ev, i) => (
                <div key={i} className="relative">
                  <span className="absolute -left-[1.35rem] top-1 w-2.5 h-2.5 rounded-full bg-sky-500 border-2 border-white" />
                  <div className="ml-2">
                    <p className="text-xs text-slate-400 mb-0.5">
                      {ev.timestamp ? fmtShort(ev.timestamp) : "—"}
                      {ev.location ? ` · ${ev.location}` : ""}
                    </p>
                    <p className="text-sm text-slate-700">{ev.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <p className="text-[10px] text-slate-400 text-right">
          Last updated: {fmtDate(data.lastUpdated)}
        </p>
      </div>
    </div>
  );
}
