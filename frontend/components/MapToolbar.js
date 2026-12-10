"use client";
import React from "react";
import { Waves, Layers, Radio, Map, Mountain, Satellite } from "lucide-react";

export default function MapToolbar({
  mode,
  presentationMode,
  onChangePresentationMode,
  basemapStyle,
  onChangeBasemapStyle,
}) {
  const presentationItems = [
    { id: "radar", label: "Radar Surface", short: "Radar", Icon: Waves },
    { id: "hybrid", label: "Hybrid", short: "Hybrid", Icon: Layers },
    { id: "stations", label: "Sensor Grid", short: "Grid", Icon: Radio },
  ];

  const basemapItems = [
    { id: "canvas", label: "Canvas", Icon: Map },
    { id: "topo", label: "Terrain", Icon: Mountain },
    { id: "satellite", label: "Satellite", Icon: Satellite },
  ];

  return (
    <>
      {/* Presentation Mode Switcher (Top Center on sm+, Bottom-Left above sheet on mobile when not route) */}
      {mode !== "route" && (
        <div
          role="group"
          aria-label="Map data presentation mode"
          className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] hidden md:flex items-center gap-1 bg-[#FFFFFF] border-2 border-[#171717] rounded-[10px] p-1 shadow-[4px_4px_0px_#171717]"
        >
          {presentationItems.map(({ id, label, Icon }) => {
            const isActive = presentationMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangePresentationMode(id)}
                aria-pressed={isActive}
                className={`px-2.5 py-1.5 rounded-[7px] font-display text-xs font-bold border-2 transition-all flex items-center gap-1.5 min-h-[34px] ${
                  isActive
                    ? "bg-[#3155F5] text-white border-[#171717] shadow-[2px_2px_0px_#171717]"
                    : "bg-[#F5F3EB] text-[#171717] border-transparent hover:border-[#171717] hover:bg-[#F5E642]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Basemap Selector (Top Right) */}
      <div
        role="group"
        aria-label="Map background style"
        className="absolute top-3 right-3 z-[1000] flex items-center gap-1 bg-[#FFFFFF] border-2 border-[#171717] rounded-[10px] p-1 shadow-[4px_4px_0px_#171717]"
      >
        {basemapItems.map(({ id, label, Icon }) => {
          const isActive =
            id === "topo"
              ? basemapStyle === "topo" || basemapStyle === "osm"
              : basemapStyle === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeBasemapStyle(id)}
              aria-pressed={isActive}
              title={`${label} basemap`}
              className={`px-2.5 py-1.5 rounded-[7px] font-display text-[11px] font-bold border-2 transition-all flex items-center gap-1 min-h-[36px] ${
                isActive
                  ? "bg-[#3155F5] text-white border-[#171717] shadow-[2px_2px_0px_#171717]"
                  : "bg-[#F5F3EB] text-[#171717] border-transparent hover:border-[#171717] hover:bg-[#F5E642]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Mobile Compact Presentation Switcher (below Basemap on small screens) */}
      {mode !== "route" && (
        <div
          role="group"
          aria-label="Mobile map presentation mode"
          className="absolute top-16 right-3 z-[1000] flex md:hidden items-center gap-1 bg-[#FFFFFF] border-2 border-[#171717] rounded-[10px] p-1 shadow-[3px_3px_0px_#171717]"
        >
          {presentationItems.map(({ id, short, Icon }) => {
            const isActive = presentationMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangePresentationMode(id)}
                aria-pressed={isActive}
                className={`px-2 py-1 rounded-[6px] font-display text-[10px] font-bold border transition-all flex items-center gap-1 min-h-[32px] ${
                  isActive
                    ? "bg-[#3155F5] text-white border-[#171717]"
                    : "bg-[#F5F3EB] text-[#171717] border-transparent"
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span>{short}</span>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
