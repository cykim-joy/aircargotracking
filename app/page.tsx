"use client";

import { useState, useRef } from "react";
import { useSession } from "@/lib/useSession";
import OceanResult from "@/components/OceanResult";
import AirResult from "@/components/AirResult";
import ExpressResult from "@/components/ExpressResult";
import FlightResult from "@/components/FlightResult";
import type {
  OceanTrackingResponse,
  AirTrackingResponse,
  ExpressTrackingResponse,
  FlightTrackingResponse,
} from "@/lib/types";

type Tab = "ocean" | "air" | "express";

const TABS: {
  id: Tab;
  label: string;
  icon: string;
  inputLabel: string;
  placeholder: string;
}[] = [
  {
    id: "ocean",
    label: "해상 Ocean",
    icon: "🚢",
    inputLabel: "Master B/L No.",
    placeholder: "e.g. MAEU123456789",
  },
  {
    id: "air",
    label: "항공 Air",
    icon: "✈️",
    inputLabel: "항공 편명",
    placeholder: "e.g. KE001",
  },
  {
    id: "express",
    label: "특송 Express",
    icon: "📦",
    inputLabel: "Tracking No.",
    placeholder: "DHL tracking number",
  },
];

function Skeleton() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 animate-pulse space-y-4">
      <div className="h-4 bg-slate-200 rounded w-1/3" />
      <div className="h-4 bg-slate-200 rounded w-1/2" />
      <div className="mt-6 grid grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("ocean");
  const [inputValue, setInputValue] = useState("");
  const expressCarrier = "DHL" as const;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [oceanResult, setOceanResult] = useState<OceanTrackingResponse | null>(null);
  const [airResult, setAirResult] = useState<AirTrackingResponse | null>(null);
  const [expressResult, setExpressResult] = useState<ExpressTrackingResponse | null>(null);
  const [flightResult, setFlightResult] = useState<FlightTrackingResponse | null>(null);

  // Air tab PDF state
  const [airFile, setAirFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { expired, reset: resetSession } = useSession();

  function clearAirFile() {
    setAirFile(null);
    setExtractError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleAirFile(file: File) {
    setAirFile(file);
    setExtracting(true);
    setExtractError(null);
    setInputValue("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/parse-awb", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "파싱 오류");
      const extracted: string | null = data.awbNumber ?? data.flightNumber ?? null;
      if (extracted) {
        setInputValue(extracted);
      } else {
        setExtractError("편명을 찾지 못했습니다. 직접 입력해주세요.");
      }
    } catch (e) {
      setExtractError(e instanceof Error ? e.message : "파일 파싱에 실패했습니다.");
    } finally {
      setExtracting(false);
    }
  }

  function selectTab(tab: Tab) {
    setActiveTab(tab);
    setInputValue("");
    setError(null);
    setOceanResult(null);
    setAirResult(null);
    setExpressResult(null);
    setFlightResult(null);
    clearAirFile();
  }

  function clearResults() {
    setInputValue("");
    setError(null);
    setOceanResult(null);
    setAirResult(null);
    setExpressResult(null);
  }

  const hasResult = oceanResult || airResult || flightResult || expressResult;

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const value = inputValue.trim().toUpperCase();
    if (!value) return;

    setLoading(true);
    setError(null);
    setOceanResult(null);
    setAirResult(null);
    setExpressResult(null);

    try {
      let url: string;
      let body: object;

      if (activeTab === "ocean") {
        url = "/api/track/ocean";
        body = { blNumber: value };
      } else if (activeTab === "air") {
        url = "/api/track/flight";
        body = { flightNumber: value };
      } else {
        url = "/api/track/express";
        body = { trackingNumber: value, carrier: expressCarrier };
      }

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        throw new Error((b as { message?: string }).message ?? `Server error ${res.status}`);
      }

      const data = await res.json();
      if (activeTab === "ocean")    setOceanResult(data as OceanTrackingResponse);
      else if (activeTab === "air") setFlightResult(data as FlightTrackingResponse);
      else                          setExpressResult(data as ExpressTrackingResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  const tab = TABS.find((t) => t.id === activeTab)!;

  return (
    <>
      {/* Session expired overlay */}
      {expired && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center">
            <div className="text-4xl mb-3">⏱</div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Session Expired</h2>
            <p className="text-slate-500 text-sm mb-6">
              Your session has been automatically closed after 8 hours. Click below to start a new session.
            </p>
            <button
              onClick={() => { resetSession(); clearResults(); }}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg transition-colors"
            >
              Start New Session
            </button>
          </div>
        </div>
      )}

      {/* Tab bar */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl mb-6 w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => selectTab(t.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all
              ${activeTab === t.id
                ? "bg-white shadow text-slate-900"
                : "text-slate-500 hover:text-slate-700"
              }`}
          >
            <span>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Search card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">
          {activeTab === "air" ? "Air Shipment Tracking" : "Shipment Tracking"}
        </h1>
        <p className="text-slate-500 text-sm mb-6">
          {activeTab === "ocean"   && "Enter a Master B/L number to view ocean freight status."}
          {activeTab === "air"     && "항공 편명을 직접 입력하거나, AWB을 첨부하세요."}
          {activeTab === "express" && "Select carrier and enter your tracking number."}
        </p>

        <form onSubmit={handleSearch} className="space-y-3">

          {/* Express carrier selector */}
          {activeTab === "express" && (
            <div className="flex gap-2">
              <button
                type="button"
                className="px-5 py-2 rounded-lg text-sm font-bold border-2 bg-yellow-400 border-yellow-500 text-yellow-900"
              >
                DHL
              </button>
            </div>
          )}

          {activeTab === "air" ? (
            /* Air tab: flight number input + PDF upload */
            <div className="space-y-4">

              {/* Text input row */}
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    항공 편명
                  </label>
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="e.g. KE001"
                    disabled={loading || extracting}
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm font-mono uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent placeholder:normal-case placeholder:tracking-normal placeholder:font-sans placeholder:text-slate-400 disabled:bg-slate-50"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <button
                    type="submit"
                    disabled={loading || extracting || !inputValue.trim()}
                    className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-lg transition-colors text-sm whitespace-nowrap"
                  >
                    {loading ? "Searching..." : "Track"}
                  </button>
                  {(hasResult || error) && (
                    <button
                      type="button"
                      onClick={clearResults}
                      className="text-slate-500 hover:text-slate-700 border border-slate-300 hover:border-slate-400 px-4 py-2.5 rounded-lg text-sm transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* PDF drop zone */}
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1.5">
                  또는 AWB PDF 첨부
                  <span className="ml-1 font-normal text-slate-400">(편명 자동 추출)</span>
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleAirFile(f);
                  }}
                />

                <div
                  role="button"
                  tabIndex={0}
                  aria-label="AWB PDF 파일 선택"
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files[0];
                    if (f) handleAirFile(f);
                  }}
                  className={[
                    "border-2 border-dashed rounded-xl px-5 py-4 cursor-pointer transition-colors select-none",
                    airFile
                      ? "border-brand-400 bg-brand-50"
                      : "border-slate-300 hover:border-brand-400 hover:bg-slate-50",
                  ].join(" ")}
                >
                  {airFile ? (
                    <div className="flex items-center gap-3">
                      <span className="text-xl flex-shrink-0">📄</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 truncate">{airFile.name}</p>
                        {extracting && (
                          <p className="text-xs text-brand-500 animate-pulse mt-0.5">
                            편명 추출 중...
                          </p>
                        )}
                        {!extracting && inputValue && !extractError && (
                          <p className="text-xs text-green-600 mt-0.5">
                            완료: <span className="font-mono font-semibold">{inputValue}</span>
                          </p>
                        )}
                        {!extracting && extractError && (
                          <p className="text-xs text-amber-600 mt-0.5">⚠ {extractError}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearAirFile();
                          setInputValue("");
                        }}
                        className="text-slate-400 hover:text-red-500 flex-shrink-0 text-lg leading-none"
                        aria-label="파일 제거"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      <span className="text-3xl flex-shrink-0">📂</span>
                      <div>
                        <p className="text-sm font-medium text-slate-600">
                          AWB PDF를 드래그하거나 클릭하여 선택
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">.pdf 형식 7 최대 20MB</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

          ) : (
            /* Ocean / Express: standard text input */
            <>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  {tab.inputLabel}
                </label>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={tab.placeholder}
                  disabled={loading}
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm font-mono uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent placeholder:normal-case placeholder:tracking-normal placeholder:font-sans placeholder:text-slate-400"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  disabled={loading || !inputValue.trim()}
                  className="bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-lg transition-colors text-sm whitespace-nowrap"
                >
                  {loading ? "Searching..." : "Track"}
                </button>
                {(hasResult || error) && (
                  <button
                    type="button"
                    onClick={clearResults}
                    className="text-slate-500 hover:text-slate-700 border border-slate-300 hover:border-slate-400 px-4 py-2.5 rounded-lg text-sm transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* DHL timeline button */}
            {activeTab === "express" && inputValue.trim() && (
              <div className="mt-3">
                <a
                  href={`https://mydhl.express.dhl/kr/en/tracking.html#/results?id=${encodeURIComponent(inputValue.trim().toUpperCase())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#FFCC00] hover:bg-[#e6b800] text-[#CC0000] px-5 py-2.5 rounded-lg transition-colors shadow-sm"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                  </svg>
                  View Timeline on DHL
                </a>
              </div>
            )}
            </>
          )}
        </form>
      </div>

      {/* States */}
      {loading && <Skeleton />}

      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex gap-4 items-start">
          <span className="text-red-400 text-xl mt-0.5">⚠</span>
          <div>
            <p className="font-semibold text-red-700 mb-1">Could not retrieve shipment data</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      )}

      {!loading && oceanResult   && <OceanResult   data={oceanResult} />}
      {!loading && flightResult  && <FlightResult  data={flightResult} />}
      {!loading && expressResult && <ExpressResult data={expressResult} />}
    </>
  );
}
