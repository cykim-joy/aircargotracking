"use client";

import type { OceanTrackingResponse, OceanStatus } from "@/lib/types";

const STATUS_META: Record<OceanStatus, { label: string; color: string; dot: string }> = {
  BOOKING_CONFIRMED: { label: "Booking Confirmed", color: "bg-gray-100 text-gray-700",     dot: "bg-gray-400" },
  CARGO_RECEIVED:    { label: "Cargo Received",    color: "bg-blue-100 text-blue-700",     dot: "bg-blue-500" },
  LOADED:            { label: "Loaded",            color: "bg-indigo-100 text-indigo-700", dot: "bg-indigo-500" },
  DEPARTED:          { label: "Departed",          color: "bg-purple-100 text-purple-700", dot: "bg-purple-500" },
  IN_TRANSIT:        { label: "In Transit",        color: "bg-amber-100 text-amber-700",   dot: "bg-amber-500" },
  ARRIVED:           { label: "Arrived",           color: "bg-teal-100 text-teal-700",     dot: "bg-teal-500" },
  DISCHARGED:        { label: "Discharged",        color: "bg-cyan-100 text-cyan-700",     dot: "bg-cyan-500" },
  CUSTOMS_CLEARED:   { label: "Customs Cleared",   color: "bg-lime-100 text-lime-700",     dot: "bg-lime-500" },
  DELIVERED:         { label: "Delivered",         color: "bg-green-100 text-green-700",   dot: "bg-green-500" },
};

function fmtDate(iso: string | null, fallback = "—") {
  if (!iso) return fallback;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZoneName: "short",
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

function StatusBadge({ status }: { status: OceanStatus }) {
  const meta = STATUS_META[status] ?? { label: status, color: "bg-gray-100 text-gray-700", dot: "bg-gray-400" };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full ${meta.color}`}>
      <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export default function OceanResult({ data }: { data: OceanTrackingResponse }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-brand-900 text-white px-8 py-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-brand-100 uppercase tracking-widest mb-0.5">Master B/L</p>
          <h2 className="text-xl font-bold tracking-wider font-mono">{data.blNumber}</h2>
        </div>
        <StatusBadge status={data.status} />
      </div>

      <div className="p-8 space-y-8">
        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Shipment Overview</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <InfoCard label="Carrier"           value={data.carrierName} />
            <InfoCard label="Vessel"            value={data.vesselName} />
            <InfoCard label="Voyage No."        value={data.voyageNumber} mono />
            <InfoCard label="Port of Loading"   value={`${data.polName} (${data.polCode})`} />
            <InfoCard label="Port of Discharge" value={`${data.podName} (${data.podCode})`} />
            <InfoCard label="Current Location"  value={data.currentLocation} />
          </div>
        </section>

        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Key Dates</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <InfoCard label="ETD"          value={fmtDate(data.etd)} />
            <InfoCard label="ATD (Actual)" value={fmtDate(data.atd, "Not yet departed")} />
            <InfoCard label="ETA"          value={fmtDate(data.eta)} />
            <InfoCard label="ATA (Actual)" value={fmtDate(data.ata, "Not yet arrived")} />
          </div>
        </section>

        <section>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
            Containers ({data.containers.length})
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">#</th>
                  <th className="text-left px-4 py-3 font-medium">Container No.</th>
                  <th className="text-left px-4 py-3 font-medium">Type</th>
                  <th className="text-left px-4 py-3 font-medium">Seal No.</th>
                  <th className="text-right px-4 py-3 font-medium">Weight (kg)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.containers.map((c, i) => (
                  <tr key={c.number} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-800">{c.number}</td>
                    <td className="px-4 py-3">
                      <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-2 py-0.5 rounded">{c.type}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600">{c.sealNumber ?? "—"}</td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {c.weightKg != null ? c.weightKg.toLocaleString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="text-xs text-slate-400 text-right">Last updated: {fmtDate(data.lastUpdated)}</p>
      </div>
    </div>
  );
}
