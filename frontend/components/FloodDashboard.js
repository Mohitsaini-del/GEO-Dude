"use client";
import React from "react";
import { Radio, AlertOctagon, AlertTriangle, CheckCircle2 } from "lucide-react";
import { FLOOD_META, STATE_ICONS } from "../lib/theme";
import { SectionDivider, RiskBadge } from "./ui";
import { FloodIllustration } from "./Illustrations";
import RegionGrid from "./RegionGrid";
import MapLayerControls from "./MapLayerControls";

export default function FloodDashboard({
  regions,
  activeRegion,
  onSelectRegion,
  currentRegion,
  grid,
  counts,
  totalCells,
  show,
  onChangeShow,
}) {
  const highPct = Math.round((counts.high / totalCells) * 100);
  const modPct = Math.round((counts.moderate / totalCells) * 100);
  const lowPct = Math.max(0, 100 - highPct - modPct);

  const overallKey =
    counts.high > 5 || highPct >= 15
      ? "high"
      : counts.moderate > 10 || modPct >= 25
      ? "moderate"
      : "low";
  const overallMeta = FLOOD_META[overallKey];

  return (
    <div className="space-y-4">
      <SectionDivider number="01" label="Flood Intelligence" accent="bg-[#9BE8B2]" />

      {/* Editorial Banner Label */}
      <div className="px-1">
        <p className="font-display text-lg font-bold tracking-tight text-[#171717] leading-none">
          MONITOR THE UNSEEN.
        </p>
      </div>

      {/* Regional Summary Card */}
      <div className="neo-card p-3.5 space-y-3 bg-white bg-contour-lines">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <FloodIllustration className="w-11 h-11 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span aria-hidden="true">{STATE_ICONS[activeRegion] || "🏔️"}</span>
                <h2 className="font-display text-base font-bold text-[#171717] truncate">
                  {currentRegion?.label || "Select State"}
                </h2>
              </div>
              <p className="font-mono text-[11px] text-[#525252] mt-0.5">
                {grid?.features?.length || 0} active survey cells
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] border-2 border-[#171717] bg-[#F5E642] font-mono text-[10px] font-bold text-[#171717]">
              <Radio className="w-3 h-3" />
              7D RADAR
            </span>
            <RiskBadge
              label={overallMeta.label}
              hex={overallMeta.hex}
              textColor={overallKey === "high" ? "#FFFFFF" : "#171717"}
              size="xs"
            />
          </div>
        </div>

        {/* Segmented Horizontal Risk Distribution Bar */}
        <div className="pt-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#171717] mb-1.5">
            <span className="font-display uppercase tracking-wide">Risk Distribution</span>
            <span className="font-mono text-[#ED514A]">
              {counts.high} High Alert ({highPct}%)
            </span>
          </div>
          <div className="w-full h-4 rounded-[6px] border-2 border-[#171717] bg-[#E9E6DC] flex overflow-hidden">
            <div
              className="bg-[#29B56A] h-full transition-all duration-300 border-r border-[#171717]"
              style={{ width: `${(counts.low / totalCells) * 100}%` }}
              title={`Low: ${counts.low}`}
            />
            <div
              className="bg-[#F2B93B] h-full transition-all duration-300 border-r border-[#171717]"
              style={{ width: `${(counts.moderate / totalCells) * 100}%` }}
              title={`Moderate: ${counts.moderate}`}
            />
            <div
              className="bg-[#ED514A] h-full transition-all duration-300"
              style={{ width: `${(counts.high / totalCells) * 100}%` }}
              title={`High: ${counts.high}`}
            />
          </div>
        </div>
      </div>

      {/* Asymmetric 3-Card Risk Statistics */}
      <div className="grid grid-cols-12 gap-2">
        {/* Featured Asymmetric Card: HIGH RISK */}
        <div className="col-span-12 sm:col-span-6 border-2 border-[#171717] rounded-[10px] shadow-[4px_4px_0px_#171717] bg-[#ED514A] text-white p-3 flex items-center justify-between">
          <div>
            <span className="font-display text-[10px] font-bold uppercase tracking-wider opacity-95 block">
              HIGH RISK
            </span>
            <div className="font-mono text-2xl font-bold leading-none mt-1">
              {counts.high}
            </div>
            <p className="text-[10px] font-medium opacity-90 mt-1">
              Inundation cells ({highPct}%)
            </p>
          </div>
          <span className="w-9 h-9 rounded-[8px] border-2 border-[#171717] bg-white text-[#ED514A] flex items-center justify-center shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </span>
        </div>

        {/* MODERATE RISK */}
        <div className="col-span-6 sm:col-span-3 border-2 border-[#171717] rounded-[10px] shadow-[3px_3px_0px_#171717] bg-[#F2B93B] text-[#171717] p-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-display text-[9px] font-bold uppercase tracking-wide">
              MODERATE
            </span>
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          </div>
          <div className="font-mono text-xl font-bold leading-none mt-1.5">
            {counts.moderate}
          </div>
          <span className="font-mono text-[9px] font-semibold mt-1">{modPct}% watch</span>
        </div>

        {/* LOW RISK */}
        <div className="col-span-6 sm:col-span-3 border-2 border-[#171717] rounded-[10px] shadow-[3px_3px_0px_#171717] bg-[#9BE8B2] text-[#171717] p-2.5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-display text-[9px] font-bold uppercase tracking-wide">
              LOW RISK
            </span>
            <CheckCircle2 className="w-3.5 h-3.5 text-[#171717] shrink-0" />
          </div>
          <div className="font-mono text-xl font-bold leading-none mt-1.5">
            {counts.low}
          </div>
          <span className="font-mono text-[9px] font-semibold mt-1">{lowPct}% safe</span>
        </div>
      </div>

      {/* Regional Territory Selector */}
      <RegionGrid
        regions={regions}
        activeRegion={activeRegion}
        onSelectRegion={onSelectRegion}
        mode="flood"
      />

      {/* Collapsible Map Layers */}
      <MapLayerControls show={show} onChangeShow={onChangeShow} />
    </div>
  );
}
