"use client";

import { useState, useMemo } from "react";
import { SEA_PORTS } from "@/lib/referenceData";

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

const DATA = dedupe(SEA_PORTS);

export default function SeaportsPage() {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();

  const filtered = useMemo(
    () =>
      DATA.filter(
        (p) =>
          p.code.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.country.toLowerCase().includes(q)
      ),
    [q]
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* 헤더 */}
      <div className="px-8 py-6 border-b border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-2xl">⚓</span>
          <div>
            <h1 className="text-xl font-bold text-slate-900">항구코드 찾기</h1>
            <p className="text-sm text-slate-500">
              UN/LOCODE 항구 코드 · 총 {DATA.length}개
            </p>
          </div>
          <a
            href="https://service.unece.org/trade/locode/service/search"
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto flex items-center gap-1.5 text-xs text-teal-600 hover:text-teal-700 font-medium"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            UN/LOCODE 공식 검색
          </a>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="코드, 항구명, 도시, 국가로 검색…"
          className="w-full max-w-md border border-slate-200 rounded-lg px-4 py-2.5 text-sm
                     focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent
                     placeholder:text-slate-400"
        />
        <p className="text-xs text-slate-400 mt-2">{filtered.length}개 표시 중</p>
      </div>

      {/* 테이블 */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wide border-b border-slate-100">
            <tr>
              <th className="text-left px-6 py-3 font-medium w-32">UN/LOCODE</th>
              <th className="text-left px-6 py-3 font-medium">항구명</th>
              <th className="text-left px-6 py-3 font-medium w-36">도시</th>
              <th className="text-left px-6 py-3 font-medium w-24">국가</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.map((p) => (
              <tr key={p.code} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-3">
                  <span className="font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded text-xs tracking-wider">
                    {p.code}
                  </span>
                </td>
                <td className="px-6 py-3 text-slate-800 font-medium">{p.name}</td>
                <td className="px-6 py-3 text-slate-600">{p.city}</td>
                <td className="px-6 py-3 text-slate-500 flex items-center gap-2">
                  <span>{flag(p.country)}</span>
                  <span className="font-mono text-xs">{p.country}</span>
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
