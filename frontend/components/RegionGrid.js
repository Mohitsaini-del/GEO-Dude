"use client";
import React from "react";
import { STATE_ABBR, STATE_ICONS } from "../lib/theme";

export default function RegionGrid({
  regions = [],
  activeRegion,
  onSelectRegion,
  mode = "flood",
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="font-display text-[11px] font-bold uppercase tracking-wider text-[#171717]">
          Regional Territories ({regions.length})
        </span>
        <span className="font-mono text-[10px] font-bold text-[#525252]">
          {mode === "drought" ? "ET0 + SOIL" : "7D RADAR"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1 pb-1">
        {regions.map((r) => {
          const isSelected = activeRegion === r.id;
          const abbr = STATE_ABBR[r.id] || r.id.toUpperCase();

          return (
            <button
              key={r.id}
              type="button"
              onClick={() => onSelectRegion(r.id)}
              aria-pressed={isSelected}
              className={`flex flex-col justify-between p-2.5 rounded-[10px] border-2 border-[#171717] text-left transition-all duration-150 min-h-[62px] ${
                isSelected
                  ? "bg-[#3155F5] text-white shadow-[3px_3px_0px_#171717]"
                  : "bg-white text-[#171717] shadow-[2px_2px_0px_#171717] hover:bg-[#F5E642]/50"
              }`}
            >
              <div className="flex items-center justify-between gap-1 w-full">
                <span
                  className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[4px] border border-[#171717] ${
                    isSelected ? "bg-[#F5E642] text-[#171717]" : "bg-[#E9E6DC] text-[#171717]"
                  }`}
                >
                  {abbr}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-[4px] border border-[#171717] ${
                    isSelected
                      ? "bg-[#9BE8B2] text-[#171717]"
                      : "bg-[#9BE8B2]/70 text-[#171717]"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#171717]" />
                  LIVE
                </span>
              </div>

              <div className="flex items-center gap-1.5 mt-1.5 min-w-0">
                <span className="text-xs shrink-0" aria-hidden="true">
                  {STATE_ICONS[r.id] || "📍"}
                </span>
                <span className="font-display text-xs font-bold truncate">
                  {r.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
