"use client";

import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";

const TYPE_COLORS = {
  phishing: "#E11D48",
  "fake job": "#D97706",
  "online shopping": "#7C3AED",
  "loan app": "#2563EB",
  lottery: "#0891B2",
  impersonation: "#9333EA",
  "spear-phishing": "#DB2777",
  other: "#475569",
};

const TYPE_ICONS = {
  phishing: "◉",
  "fake job": "▣",
  "online shopping": "▰",
  "loan app": "¤",
  impersonation: "◆",
  "spear-phishing": "◎",
  other: "!",
};

function createDensityIcon(color, symbol, count) {
  const badge = count > 1
    ? `<span style="position:absolute;right:-7px;top:-7px;min-width:22px;height:22px;padding:0 5px;border-radius:999px;background:#17253A;color:white;border:2px solid white;display:grid;place-items:center;font-size:10px;font-weight:800;box-shadow:0 4px 10px rgba(23,37,58,.22)">${count}</span>`
    : "";

  return L.divIcon({
    className: "density-marker",
    html: `<div style="position:relative;width:46px;height:46px;display:grid;place-items:center;border-radius:50% 50% 50% 12%;transform:rotate(-45deg);background:${color};border:3px solid white;box-shadow:0 8px 18px rgba(23,37,58,.24)">
      <span style="transform:rotate(45deg);color:white;font-family:Arial,sans-serif;font-size:21px;font-weight:900;line-height:1">${symbol}</span>
      ${badge}
    </div>`,
    iconSize: [46, 46],
    iconAnchor: [23, 46],
    tooltipAnchor: [0, -42],
  });
}

export default function LocationDensityMap({ locations = [] }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const density = useMemo(() => {
    const grouped = new Map();
    locations.forEach((location) => {
      const key = `${Number(location.latitude).toFixed(2)},${Number(location.longitude).toFixed(2)}`;
      const current = grouped.get(key) || {
        latitude: Number(location.latitude),
        longitude: Number(location.longitude),
        count: 0,
        types: {},
      };
      current.count += 1;
      current.types[location.scam_type || "other"] =
        (current.types[location.scam_type || "other"] || 0) + 1;
      grouped.set(key, current);
    });
    return [...grouped.values()];
  }, [locations]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [27.7172, 85.324],
      zoom: 7,
      scrollWheelZoom: true,
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomright" }).addTo(map);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.CircleMarker) map.removeLayer(layer);
    });

    if (!density.length) return;
    const bounds = [];

    density.forEach((item) => {
      const typeEntries = Object.entries(item.types)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      const dominantType = typeEntries[0]?.[0] || "other";
      const markerColor = TYPE_COLORS[dominantType] || TYPE_COLORS.other;
      const typeRows = typeEntries
        .map(([type, count]) => {
          const color = TYPE_COLORS[type] || TYPE_COLORS.other;
          return `<div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:7px">
            <span style="display:flex;align-items:center;gap:7px;text-transform:capitalize">
              <i style="width:8px;height:8px;border-radius:999px;background:${color};display:inline-block"></i>${type}
            </span>
            <b>${count}</b>
          </div>`;
        })
        .join("");

      const markerSymbol = TYPE_ICONS[dominantType] || TYPE_ICONS.other;
      const marker = L.marker([item.latitude, item.longitude], {
        icon: createDensityIcon(markerColor, markerSymbol, item.count),
      }).addTo(map);

      marker.bindTooltip(
        `<div style="min-width:190px;font-family:Arial,sans-serif">
          <div style="font-size:13px;font-weight:800;color:#17253A">${item.count} report${item.count === 1 ? "" : "s"} nearby</div>
          <div style="margin-top:8px;padding-top:7px;border-top:1px solid #E5E7EB">${typeRows}</div>
        </div>`,
        {
          direction: "top",
          offset: [0, -10],
          opacity: 1,
          className: "density-tooltip",
        }
      );
      bounds.push([item.latitude, item.longitude]);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 11);
    } else {
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 12 });
    }
    window.requestAnimationFrame(() => map.invalidateSize());
  }, [density]);

  const legendTypes = useMemo(() => {
    const present = new Set(locations.map((location) => location.scam_type || "other"));
    return [...present].slice(0, 8);
  }, [locations]);

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div ref={mapRef} className="h-[420px] w-full" />
      {legendTypes.length > 0 && (
        <div className="pointer-events-none absolute left-3 top-3 z-[500] max-w-[calc(100%-24px)] rounded-xl border border-white/80 bg-white/95 px-3 py-2 shadow-[0_8px_24px_rgba(15,23,42,.16)] backdrop-blur">
          <p className="mb-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#68737F]">Scam types</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {legendTypes.map((type) => (
              <span key={type} className="flex items-center gap-1.5 text-[11px] font-bold capitalize text-[#344054]">
                <i
                  className="h-2.5 w-2.5 rounded-full border-2 border-white shadow-sm"
                  style={{ background: TYPE_COLORS[type] || TYPE_COLORS.other }}
                />
                {type}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
