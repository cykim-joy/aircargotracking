"use client";

import { useEffect, useRef } from "react";

// Major international airport coordinates
const AIRPORT_COORDS: Record<string, [number, number]> = {
  ICN:[37.4602,126.4407],GMP:[37.5583,126.7906],PUS:[35.1796,128.9381],
  NRT:[35.7647,140.3863],HND:[35.5494,139.7798],KIX:[34.4272,135.2440],
  PEK:[40.0799,116.6031],PVG:[31.1443,121.8083],CAN:[23.3924,113.2990],
  HKG:[22.3080,113.9185],TPE:[25.0777,121.2326],
  SIN:[1.3644,103.9915],KUL:[2.7456,101.7099],BKK:[13.6811,100.7475],
  CGK:[6.1256,106.6559],MNL:[14.5086,121.0194],SGN:[10.8188,106.6520],
  DEL:[28.5562,77.1000],BOM:[19.0896,72.8656],MAA:[12.9941,80.1709],
  BLR:[13.1986,77.7066],CMB:[7.1808,79.8841],DAC:[23.8433,90.3978],
  DXB:[25.2528,55.3644],AUH:[24.4330,54.6511],DOH:[25.2731,51.6081],
  KWI:[29.2267,47.9689],MCT:[23.5933,58.2844],
  LHR:[51.4775,-0.4614],CDG:[49.0097,2.5479],AMS:[52.3086,4.7639],
  FRA:[50.0379,8.5622],MUC:[48.3537,11.7860],ZUR:[47.4647,8.5492],
  FCO:[41.8003,12.2389],MXP:[45.6306,8.7231],MAD:[40.4983,-3.5676],
  JFK:[40.6413,-73.7781],LAX:[33.9425,-118.4081],ORD:[41.9742,-87.9073],
  MIA:[25.7959,-80.2870],IAH:[29.9902,-95.3368],ATL:[33.6407,-84.4277],
  YYZ:[43.6772,-79.6306],MEX:[19.4363,-99.0721],GRU:[23.4356,-46.4731],
  JNB:[-26.1336,28.2416],NBO:[-1.3192,36.9275],ADD:[8.9779,38.7993],
  SYD:[-33.9461,151.1772],MEL:[-37.6690,144.8410],AKL:[-37.0082,174.7850],
  SVO:[55.9726,37.4146],
};

function toRad(d: number) { return (d * Math.PI) / 180; }
function toDeg(r: number) { return (r * 180) / Math.PI; }

function greatCirclePoints(lat1:number,lng1:number,lat2:number,lng2:number,n=60): [number,number][] {
  const r1=toRad(lat1),lon1=toRad(lng1),r2=toRad(lat2),lon2=toRad(lng2);
  const d=2*Math.asin(Math.sqrt(Math.pow(Math.sin((r2-r1)/2),2)+Math.cos(r1)*Math.cos(r2)*Math.pow(Math.sin((lon2-lon1)/2),2)));
  if(d<0.0001) return [[lat1,lng1],[lat2,lng2]];
  const pts: [number,number][] = [];
  for(let i=0;i<=n;i++) {
    const f=i/n,A=Math.sin((1-f)*d)/Math.sin(d),B=Math.sin(f*d)/Math.sin(d);
    const x=A*Math.cos(r1)*Math.cos(lon1)+B*Math.cos(r2)*Math.cos(lon2);
    const y=A*Math.cos(r1)*Math.sin(lon1)+B*Math.cos(r2)*Math.sin(lon2);
    const z=A*Math.sin(r1)+B*Math.sin(r2);
    pts.push([toDeg(Math.atan2(z,Math.sqrt(x*x+y*y))),toDeg(Math.atan2(y,x))]);
  }
  return pts;
}

interface FlightMapProps {
  // Aircraft position mode (real-time)
  lat?: number;
  lng?: number;
  heading?: number;
  flightNumber?: string;
  // Route mode (AWB-based)
  originCode?: string;
  originName?: string;
  destCode?: string;
  destName?: string;
  progress?: number;
}

export default function FlightMap({ lat, lng, heading, flightNumber, originCode, originName, destCode, destName, progress }: FlightMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<ReturnType<typeof import("leaflet")["map"]> | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    Promise.all([
      import("leaflet"),
      new Promise<void>((res) => {
        if (document.getElementById("leaflet-css")) { res(); return; }
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.onload = () => res();
        document.head.appendChild(link);
      }),
    ]).then(([L]) => {
      if (!containerRef.current || mapRef.current) return;

      const hasAircraft = lat != null && lng != null;
      const originCoord = originCode ? AIRPORT_COORDS[originCode] : null;
      const destCoord = destCode ? AIRPORT_COORDS[destCode] : null;

      let center: [number, number] = hasAircraft ? [lat!, lng!] : [20, 20];
      let zoom = hasAircraft ? 6 : 2;
      if (!hasAircraft && originCoord && destCoord) {
        center = [(originCoord[0]+destCoord[0])/2,(originCoord[1]+destCoord[1])/2];
      }

      const map = L.map(containerRef.current, { center, zoom, scrollWheelZoom: false });
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      // Ctrl+scroll zoom
      const el = containerRef.current;
      el.addEventListener("wheel", (e: WheelEvent) => {
        if (e.ctrlKey) { e.preventDefault(); e.deltaY < 0 ? map.zoomIn() : map.zoomOut(); }
      }, { passive: false });

      // Ctrl hint
      const hint = document.createElement("div");
      hint.style.cssText = "position:absolute;bottom:8px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.65);color:#fff;font-size:11px;padding:4px 12px;border-radius:20px;pointer-events:none;z-index:1000;opacity:0;transition:opacity .3s";
      hint.textContent = "Ctrl + 스크롤로 확대/축소";
      containerRef.current.appendChild(hint);
      el.addEventListener("wheel", (e: WheelEvent) => {
        if (!e.ctrlKey) { hint.style.opacity="1"; clearTimeout((hint as unknown as {_t:number})._t); (hint as unknown as {_t:ReturnType<typeof setTimeout>})._t=setTimeout(()=>{hint.style.opacity="0";},1600); }
      });

      // Aircraft icon (rotated by heading)
      const rotate = heading ?? 0;
      const planeIcon = L.divIcon({
        className: "",
        html: `<div style="font-size:28px;line-height:1;transform:rotate(${rotate}deg);filter:drop-shadow(0 1px 3px rgba(0,0,0,.5));">✈️</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });
      const dotIcon = (color: string) => L.divIcon({
        className: "",
        html: `<div style="width:12px;height:12px;background:${color};border:2px solid white;border-radius:50%;box-shadow:0 1px 3px rgba(0,0,0,.4)"></div>`,
        iconSize: [12,12], iconAnchor: [6,6],
      });

      if (hasAircraft) {
        // Real-time aircraft position
        const gmUrl = `https://www.google.com/maps?q=${lat!.toFixed(5)},${lng!.toFixed(5)}&z=7`;
        L.marker([lat!, lng!], { icon: planeIcon })
          .bindPopup(
            `<div style="text-align:center;min-width:140px">
              <strong style="font-size:13px">${flightNumber ?? ""}</strong><br/>
              <span style="font-size:11px;color:#64748b">${lat!.toFixed(4)}, ${lng!.toFixed(4)}</span><br/>
              <a href="${gmUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;font-size:11px;color:#4285F4;font-weight:600">Google Maps에서 열기 ↗</a>
            </div>`
          )
          .addTo(map)
          .openPopup();

        // Draw route arc if airport coords known
        if (originCoord && destCoord) {
          const arc = greatCirclePoints(originCoord[0],originCoord[1],destCoord[0],destCoord[1],80);
          L.polyline(arc, { color:"#6366f1",weight:2,opacity:0.5,dashArray:"6 4" }).addTo(map);
          L.marker(originCoord, { icon: dotIcon("#10b981") }).bindTooltip(originCode!).addTo(map);
          L.marker(destCoord,   { icon: dotIcon("#ef4444") }).bindTooltip(destCode!).addTo(map);
        }

        map.setView([lat!, lng!], zoom);
      } else if (originCoord && destCoord) {
        // Route-only mode (no real-time position)
        const arc = greatCirclePoints(originCoord[0],originCoord[1],destCoord[0],destCoord[1],80);
        L.polyline(arc, { color:"#6366f1",weight:2,opacity:0.6,dashArray:"6 4" }).addTo(map);
        L.marker(originCoord, { icon: dotIcon("#10b981") }).bindTooltip(`${originCode}${originName?" · "+originName:""}`).addTo(map);
        L.marker(destCoord,   { icon: dotIcon("#ef4444") }).bindTooltip(`${destCode}${destName?" · "+destName:""}`).addTo(map);
        const pct = progress ?? 0.5;
        const idx = Math.round(pct * 80);
        const pt = arc[Math.min(idx, arc.length-1)];
        L.marker(pt, { icon: planeIcon }).bindTooltip("Estimated position").addTo(map);
        map.fitBounds(L.latLngBounds([originCoord, destCoord]), { padding:[50,50] });
      }
    });

    return () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; } };
  }, []);

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-slate-200 shadow-sm" style={{ height: 380 }}>
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
