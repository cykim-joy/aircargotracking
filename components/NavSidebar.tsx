"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

// ─── 카테고리 정의 ────────────────────────────────────────────────────────────

const CATEGORIES = [
  {
    id: "reference",
    label: "코드 참조",
    icon: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V5m8 2V5M3 11h18" />
      </svg>
    ),
    items: [
      {
        href: "/reference/airlines",
        label: "항공사 찾기",
        icon: "✈️",
        description: "IATA 2-letter 코드",
      },
      {
        href: "/reference/shipping",
        label: "선사 찾기",
        icon: "🚢",
        description: "SCAC 코드 · 얼라이언스",
      },
      {
        href: "/reference/airports",
        label: "공항코드 찾기",
        icon: "🏢",
        description: "IATA 3-letter 코드",
      },
      {
        href: "/reference/seaports",
        label: "항구코드 찾기",
        icon: "⚓",
        description: "UN/LOCODE",
      },
    ],
  },
];

// ─── NavSidebar ───────────────────────────────────────────────────────────────

export default function NavSidebar() {
  const pathname = usePathname();
  const [openCategories, setOpenCategories] = useState<string[]>(["reference"]);

  function toggleCategory(id: string) {
    setOpenCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  return (
    <aside className="w-64 shrink-0 self-start sticky top-20">
      {/* 홈 링크 */}
      <Link
        href="/"
        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-2 text-sm font-semibold transition-colors
          ${pathname === "/"
            ? "bg-brand-600 text-white shadow-sm"
            : "text-slate-600 hover:bg-slate-100"
          }`}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
        Shipment Tracking
      </Link>

      {/* 카테고리 목록 */}
      {CATEGORIES.map((cat) => {
        const isOpen = openCategories.includes(cat.id);
        const isCatActive = cat.items.some((item) => pathname.startsWith(item.href));

        return (
          <div key={cat.id} className="mb-1">
            {/* 폴더 헤더 */}
            <button
              onClick={() => toggleCategory(cat.id)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-colors
                ${isCatActive ? "text-brand-700" : "text-slate-500"}
                hover:bg-slate-100`}
            >
              <span className={`transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}>
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </span>
              <span className="text-slate-400">{cat.icon}</span>
              {cat.label}
            </button>

            {/* 하위 아이템 */}
            {isOpen && (
              <ul className="ml-4 mt-0.5 space-y-0.5 border-l-2 border-slate-100 pl-3">
                {cat.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors
                          ${isActive
                            ? "bg-brand-50 text-brand-700 font-semibold"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-800"
                          }`}
                      >
                        <span className="text-base leading-none">{item.icon}</span>
                        <div>
                          <p className="font-medium leading-tight">{item.label}</p>
                          <p className="text-[10px] text-slate-400 leading-tight mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </aside>
  );
}
