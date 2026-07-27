"use client";

import type { ExpressTrackingResponse, ExpressStatus } from "@/lib/types";

const STATUS_META: Record<ExpressStatus, { label: string; color: string; dot: string }> = {
  SHIPMENT_PICKED_UP:    { label: "Picked Up",         color: "bg-blue-100 text-blue-700",     dot: "bg-blue-500" },
  IN_TRANSIT:            { label: "In Transit",         color: "bg-amber-100 text-amber-700",   dot: "bg-amber-500" },
  WITH_DELIVERY_COURIER: { label: "Out for Delivery",   color: "bg-lime-100 text-lime-700",     dot: "bg-lime-500" },
  DELIVERED:             { label: "Delivered",          color: "bg-green-100 text-green-700",   dot: "bg-green-500" },
  DELIVERY_ATTEMPTED:    { label: "Delivery Attempted", color: "bg-orange-100 text-orange-700", dot: "bg-orange-500" },
  EXCEPTION:             { label: "Exception",          color: "bg-red-100 text-red-700",       dot: "bg-red-500" },
};

// DHL = 노랑, FedEx = 보라
const CARRIER_STYLE = {
  DHL:   { bg: "bg-yellow-400", text: "text-yellow-900", sub: "text-yellow-800" },
  FEDEX: { bg: "bg-purple-700", text: "text-white",      sub: "text-purple-200" },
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

function InfoCard({ label, value, mono = false }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl px-5 py-4">
      <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-1">{label}</p>
      <p className={`text-sm font-semibold text-slate-800 ${mono ? "font-mono" : ""}`}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: ExpressStatus }) {
  const meta = STATUS_META[status] ?? { label: status, color: "bg-gray-100 text-gray-700", dot: "bg-gray-400" };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${meta.color}`}>
      <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export default function ExpressResult({ data }: { data: ExpressTrackingResponse }) {
  const style = CARRIER_STYLE[data.carrier];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* 캐리어 브랜드 헤더 */}
      <div className={`${style.bg} px-8 py-5 flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <p className={`text-xs ${style.sub} uppercase tracking-widest mb-0.5`}>
            {data.carrier} · {data.serviceType}
          </p>
          <h2 className={`text-xl font-bold tracking-wider font-mono ${style.text}`}>
            {data.trackingNumber}
          </h2>
        </div>
        <StatusBadge status={data.status} />
      </div>

      <div className="p-8 space-y-8">
        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Shipment Overview</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <InfoCard label="Origin"                    value="Seoul, KR" />
            <InfoCard label="Destination Service Area"  value={data.destCity ? (data.destCountry ? `${data.destCity} - ${data.destCountry}` : data.destCity) : "—"} />
            <InfoCard label="Pieces"                    value={data.pieces} />
          </div>
        </section>

        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Delivery</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <InfoCard label="Est. Delivery" value={fmtDate(data.estimatedDelivery, "TBD")} />
            <InfoCard label="Delivered At"  value={fmtDate(data.deliveredAt, "Not yet delivered")} />
            <InfoCard label="Signed By"     value={data.signedBy ?? "—"} />
          </div>
        </section>

        {data.events.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Event Timeline</h3>
            <ol className="relative border-l border-slate-200 space-y-6 ml-2">
              {[...data.events].reverse().map((ev, i) => (
                <li key={i} className="ml-6">
                  <span className="absolute -left-2 flex items-center justify-center w-4 h-4 rounded-full bg-amber-100 ring-2 ring-white">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                  </span>
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-xs text-slate-400">{fmtShort(ev.timestamp)}</p>
                    {ev.code && (
                      <span className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono">
                        {ev.code}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-800">{ev.description}</p>
                  <p className="text-xs text-slate-500">{ev.location}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

                <p className="text-xs text-slate-400 text-right">Last updated: {fmtDate(data.lastUpdated)}</p>
      </div>
    </div>
  );
}
