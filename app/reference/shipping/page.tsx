"use client";

import { useState, useMemo } from "react";
import { SHIPPING_LINES } from "@/lib/referenceData";

function flag(cc: string) {
  return cc.toUpperCase().replace(/./g, (c) =>
    String.fromCodePoint(c.charCodeAt(0) + 127397)
  );
}

function dedupe<T extends { code: string; name: string }>(arr: T[]): T[] {
  const seen = new Set<string>();
  return arr.filter((item) => {
    const key = `${item.code}|${item.name}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const DATA = dedupe(SHIPPING_LINES);

const ALLIANCE_COLOR: Record<string, string> = {
  "Gemini":        "bg-blue-100 text-blue-700",
  "Premier":       "bg-purple-100 text-purple-700",
  "Ocean Alliance":"bg-teal-100 text-teal-700",
  "ONE":           "bg-indigo-100 text-indigo-700",
};

export default function ShippingPage() {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();

  const filtered = useMemo(
    () =>
      DATA.filter(
        (s) =>
          s.code.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.country.toLowerCase().includes(q) ||
          (s.alliance ?? "").toLowerCase().includes(q)
      ),
    [q]
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* 헤더 */}
      <div className="px-8 py-6 border-b border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">🚢</span>
          <div>
            <h1 className="text-xl font-bold text-slate-900">선사 찾기</h1>
            <p className="text-sm text-slate-500">
              SCAC 코드 · 총 {DATA.length}개
            </p>
          </div>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="코드, 선사명, 국가, 얼라이언스로 검색…"
          className="w-full max-w-md border border-slate-200 rounded-lg px-4 py-2.5 text-sm
                     focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent
                     placeholder:text-slate-400"
        />
        <p className="text-xs text-slate-400 mt-2">{filtered.length}개 표시 중</p>
      </div>

      {/* 테이블 */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-100">
            <tr>
              <th className="text-left px-6 py-3 font-medium w-32">SCAC 코드</th>
              <th className="text-left px-6 py-3 font-medium">선사명</th>
              <th className="text-left px-6 py-3 font-medium w-32">국가</th>
              <th className="text-left px-6 py-3 font-medium w-40">얼라이언스</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map((s) => (
              <tr key={s.code} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3">
                  <span className="font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded text-xs">
                    {s.code}
                  </span>
                </td>
                <td className="px-6 py-3 text-slate-800 font-medium">{s.name}</td>
                <td className="px-6 py-3 text-slate-500 flex items-center gap-2">
                  <span>{flag(s.country)}</span>
                  <span className="font-mono text-xs">{s.country}</span>
                </td>
                <td className="px-6 py-3">
                  {s.alliance && s.alliance !== "-" ? (
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ALLIANCE_COLOR[s.alliance] ?? "bg-slate-100 text-slate-600"}`}>
                      {s.alliance}
                    </span>
                  ) : (
                    <span className="text-slate-300 text-xs">—</span>
                  )}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400 text-sm">
                  검색 결과가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
