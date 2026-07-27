"use client";

import { useState, useMemo } from "react";
import { AIRLINES, AIRPORTS, SHIPPING_LINES } from "@/lib/referenceData";
import type { Airline, Airport, ShippingLine } from "@/lib/referenceData";

// ─── 런타임 중복 제거 (code + name 기준) ──────────────────────────────────────
function dedupe<T extends { code: string; name: string }>(arr: T[]): T[] {
  const seen = new Set<string>();
  return arr.filter((item) => {
    const key = `${item.code}|${item.name}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const UNIQUE_AIRLINES  = dedupe(AIRLINES);
const UNIQUE_AIRPORTS  = dedupe(AIRPORTS);
const UNIQUE_SHIPPING  = dedupe(SHIPPING_LINES);

type SideTab = "airline" | "airport" | "shipping";

const SIDE_TABS: { id: SideTab; label: string; icon: string }[] = [
  { id: "airline",  label: "항공사",  icon: "✈️" },
  { id: "airport",  label: "공항",    icon: "🏢" },
  { id: "shipping", label: "선사",    icon: "🚢" },
];

// ─── Flag emoji from country code ────────────────────────────────────────────

function flag(cc: string) {
  return cc
    .toUpperCase()
    .replace(/./g, (c) => String.fromCodePoint(c.charCodeAt(0) + 127397));
}

// ─── Sub-lists ────────────────────────────────────────────────────────────────

function AirlineList({ query }: { query: string }) {
  const q = query.toLowerCase();
  const filtered = useMemo(
    () =>
      UNIQUE_AIRLINES.filter(
        (a) =>
          a.code.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.country.toLowerCase().includes(q)
      ),
    [q]
  );

  return (
    <ul className="divide-y divide-slate-100">
      {filtered.map((a: Airline) => (
        <li key={a.code + a.name} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors">
          <span className="text-base">{flag(a.country)}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold font-mono text-brand-700">{a.code}</p>
            <p className="text-xs text-slate-600 truncate">{a.name}</p>
          </div>
        </li>
      ))}
      {filtered.length === 0 && (
        <li className="px-4 py-6 text-center text-xs text-slate-400">검색 결과 없음</li>
      )}
    </ul>
  );
}

function AirportList({ query }: { query: string }) {
  const q = query.toLowerCase();
  const filtered = useMemo(
    () =>
      UNIQUE_AIRPORTS.filter(
        (a) =>
          a.code.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q) ||
          a.country.toLowerCase().includes(q)
      ),
    [q]
  );

  return (
    <ul className="divide-y divide-slate-100">
      {filtered.map((a: Airport) => (
        <li key={a.code} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors">
          <span className="text-base">{flag(a.country)}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-bold font-mono text-sky-700">{a.code}</p>
              <p className="text-xs text-slate-400">{a.city}</p>
            </div>
            <p className="text-xs text-slate-500 truncate">{a.name}</p>
          </div>
        </li>
      ))}
      {filtered.length === 0 && (
        <li className="px-4 py-6 text-center text-xs text-slate-400">검색 결과 없음</li>
      )}
    </ul>
  );
}

function ShippingList({ query }: { query: string }) {
  const q = query.toLowerCase();
  const filtered = useMemo(
    () =>
      UNIQUE_SHIPPING.filter(
        (s) =>
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.country.toLowerCase().includes(q) ||
          (s.alliance ?? "").toLowerCase().includes(q)
      ),
    [q]
  );

  return (
    <ul className="divide-y divide-slate-100">
      {filtered.map((s: ShippingLine) => (
        <li key={s.code} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors">
          <span className="text-base">{flag(s.country)}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-bold font-mono text-teal-700">{s.code}</p>
              {s.alliance && s.alliance !== "-" && (
                <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded leading-none">
                  {s.alliance}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 truncate">{s.name}</p>
          </div>
        </li>
      ))}
      {filtered.length === 0 && (
        <li className="px-4 py-6 text-center text-xs text-slate-400">검색 결과 없음</li>
      )}
    </ul>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export default function Sidebar() {
  const [activeTab, setActiveTab] = useState<SideTab>("airline");
  const [query, setQuery] = useState("");

  const placeholders: Record<SideTab, string> = {
    airline:  "코드·항공사명 검색",
    airport:  "코드·공항·도시 검색",
    shipping: "코드·선사명 검색",
  };

  const counts: Record<SideTab, number> = {
    airline:  UNIQUE_AIRLINES.length,
    airport:  UNIQUE_AIRPORTS.length,
    shipping: UNIQUE_SHIPPING.length,
  };

  return (
    <aside className="w-72 shrink-0 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden self-start sticky top-4 max-h-[calc(100vh-6rem)]">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-100">
        <h2 className="text-sm font-bold text-slate-800 mb-3">코드 참조</h2>

        {/* Tab buttons */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
          {SIDE_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => { setActiveTab(t.id); setQuery(""); }}
              className={`flex-1 flex flex-col items-center py-1.5 rounded-md text-[11px] font-semibold transition-all
                ${activeTab === t.id
                  ? "bg-white shadow text-slate-900"
                  : "text-slate-500 hover:text-slate-700"
                }`}
            >
              <span className="text-sm">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-slate-100">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholders[activeTab]}
          className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2
                     focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent
                     placeholder:text-slate-400"
        />
        <p className="text-[10px] text-slate-400 mt-1.5 text-right">
          {counts[activeTab]}개 항목
        </p>
      </div>

      {/* List */}
      <div className="overflow-y-auto flex-1 text-sm">
        {activeTab === "airline"  && <AirlineList  query={query} />}
        {activeTab === "airport"  && <AirportList  query={query} />}
        {activeTab === "shipping" && <ShippingList query={query} />}
      </div>

      {/* Footer — link to IATA (항공사·공항 탭에서만 표시) */}
      {activeTab !== "shipping" && (
        <div className="px-4 py-3 border-t border-slate-100 text-center">
          <a
            href="https://www.iata.org/en/publications/directories/code-search/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-brand-600 hover:underline"
          >
            IATA 코드 공식 검색 &rarr;
          </a>
        </div>
      )}
    </aside>
  );
}
