"use client";
import React from "react";
import { AlertTriangle, Star } from "lucide-react";
import { ROUTE_SAFETY_COLORS } from "../lib/theme";
import { RiskBadge } from "./ui";

export default function RouteCard({ route, isSelected, onSelect }) {
  const isSafest = route.rank === 1;
  const statusHex = ROUTE_SAFETY_COLORS[route.safety_status] || "#29B56A";
  const statusTextColor = route.safety_status === "CAUTION" ? "#171717" : "#FFFFFF";

  return (
    <button
      type="button"
      onClick={() => onSelect(route.route_id)}
      aria-pressed={isSelected}
      className={`w-full text-left rounded-[10px] border-2 p-3 transition-all duration-150 space-y-2.5 ${
        isSelected
          ? "border-[#3155F5] bg-white shadow-[5px_5px_0px_#3155F5] ring-2 ring-[#3155F5]/20"
          : "border-[#171717] bg-white shadow-[3px_3px_0px_#171717] hover:bg-[#F5F3EB]"
      }`}
    >
      {/* Top Header: Rank + Route Name + Status */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center justify-center w-6 h-6 rounded-[6px] border-2 border-[#171717] font-mono text-[11px] font-bold shrink-0 ${
              isSelected
                ? "bg-[#3155F5] text-white"
                : isSafest
                ? "bg-[#9BE8B2] text-[#171717]"
                : "bg-[#E9E6DC] text-[#171717]"
            }`}
          >
            #{route.rank}
          </span>
          <div className="min-w-0">
            <span className="font-display text-xs font-bold text-[#171717] block truncate">
              {route.label}
            </span>
            <span className="text-[10px] text-[#525252] block truncate">
              Via {route.corridor}
            </span>
          </div>
        </div>

        <RiskBadge
          label={route.safety_status}
          hex={statusHex}
          textColor={statusTextColor}
          size="xs"
        />
      </div>

      {/* Prominent Horizontal Safety Score Visualization */}
      <div className="bg-[#F5F3EB] border-2 border-[#171717] rounded-[8px] p-2 space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-display font-bold uppercase text-[#525252]">
            Safety Score
          </span>
          <span className="font-mono text-sm font-bold text-[#171717]">
            {route.safety_score} <span className="text-[10px] text-[#525252]">/ 100</span>
          </span>
        </div>
        <div className="w-full h-2.5 bg-white border border-[#171717] rounded-[4px] overflow-hidden">
          <div
            className="h-full border-r border-[#171717] transition-all duration-300"
            style={{
              width: `${Math.min(100, Math.max(5, route.safety_score))}%`,
              backgroundColor: statusHex,
            }}
          />
        </div>
      </div>

      {/* Compact Metrics Grid */}
      <div className="grid grid-cols-4 gap-1 text-center font-mono text-[10px]">
        <div className="bg-[#F5F3EB] border border-[#171717] rounded-[6px] p-1">
          <span className="text-[8px] text-[#525252] block">DIST</span>
          <b className="text-[#171717]">{route.distance_km}km</b>
        </div>
        <div className="bg-[#F5F3EB] border border-[#171717] rounded-[6px] p-1">
          <span className="text-[8px] text-[#525252] block">ETA</span>
          <b className="text-[#171717]">~{route.duration_hrs}h</b>
        </div>
        <div className="bg-[#F5F3EB] border border-[#171717] rounded-[6px] p-1">
          <span className="text-[8px] text-[#525252] block">SLOPE</span>
          <b className="text-[#171717]">{route.avg_slope_deg}°</b>
        </div>
        <div className="bg-[#F5F3EB] border border-[#171717] rounded-[6px] p-1">
          <span className="text-[8px] text-[#525252] block">PEAK</span>
          <b className="text-[#171717]">{route.max_elevation_m}m</b>
        </div>
      </div>

      {/* Alerts / Recommended Tag */}
      {(route.hazards_detected > 0 || isSafest) && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {isSafest && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] border border-[#171717] bg-[#9BE8B2] text-[#171717] font-display text-[10px] font-bold">
              <Star className="w-3 h-3 fill-[#171717]" />
              RECOMMENDED CORRIDOR
            </span>
          )}
          {route.hazards_detected > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[5px] border border-[#171717] bg-[#ED514A] text-white font-display text-[10px] font-bold">
              <AlertTriangle className="w-3 h-3" />
              {route.hazards_detected} slide zones
            </span>
          )}
        </div>
      )}
    </button>
  );
}
