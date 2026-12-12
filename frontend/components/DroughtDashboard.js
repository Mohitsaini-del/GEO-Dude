"use client";
import React from "react";
import { Droplets, Sun, ThermometerSun, Radio, Sprout } from "lucide-react";
import { DROUGHT_COLORS, DROUGHT_BADGE_CLASSES, STATE_ICONS } from "../lib/theme";
import { SectionDivider, MetricCard, CollapsibleSection } from "./ui";
import { DroughtIllustration } from "./Illustrations";
import RegionGrid from "./RegionGrid";

function resolveDroughtSeverityKey(rawStatus) {
  const s = (rawStatus || "NORMAL").toUpperCase();
  if (s.includes("EXTREME") || s.includes("CRITICAL")) return "EXTREME";
  if (s.includes("SEVERE")) return "SEVERE";
  if (s.includes("MODERATE")) return "MODERATE";
  if (s.includes("MILD")) return "MILD";
  return "NORMAL";
}

export default function DroughtDashboard({
  regions,
  activeRegion,
  onSelectRegion,
  currentRegion,
  droughtGrid,
}) {
  const summary = droughtGrid?.summary;
  const rawLevel = (summary?.overall_drought_level || summary?.overall_status || "NORMAL").toUpperCase();
  const severityKey = resolveDroughtSeverityKey(rawLevel);
  const levelHex = DROUGHT_COLORS[severityKey] || "#29B56A";
  const badgeClass = DROUGHT_BADGE_CLASSES[severityKey] || "bg-[#29B56A] text-white";
  const deficitPct = summary?.drought_affected_pct ?? 0;

  return (
    <div className="space-y-4">
      <SectionDivider number="02" label="Drought Watch" accent="bg-[#F5E642]" />

      {/* Editorial Banner Label */}
      <div className="px-1">
        <p className="font-display text-lg font-bold tracking-tight text-[#171717] leading-none">
          UNDERSTAND THE TERRAIN.
        </p>
      </div>

      {summary ? (
        <>
          {/* Main Summary Card: Soil Moisture Deficit Focal Indicator */}
          <div className="neo-card p-3.5 space-y-3 bg-white">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <DroughtIllustration className="w-11 h-11 shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span aria-hidden="true">{STATE_ICONS[activeRegion] || "☀️"}</span>
                    <h2 className="font-display text-base font-bold text-[#171717] truncate">
                      {currentRegion?.label || "Region"}
                    </h2>
                  </div>
                  <p className="text-[11px] font-medium text-[#525252]">
                    Agricultural Moisture &amp; ET0 Stress
                  </p>
                </div>
              </div>

              <span
                className={`px-2.5 py-1 rounded-[6px] border-2 border-[#171717] font-display text-[10px] font-bold uppercase shrink-0 ${badgeClass}`}
              >
                {rawLevel}
              </span>
            </div>

            {/* Primary Visual Focal Element: Soil Moisture Deficit Area */}
            <div className="border-2 border-[#171717] rounded-[10px] bg-[#F5F3EB] p-3 space-y-2">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#525252] block">
                    Soil Moisture Deficit Area
                  </span>
                  <span className="font-mono text-2xl font-bold text-[#171717] leading-none">
                    {deficitPct}%
                  </span>
                </div>
                <span
                  className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-[5px] border border-[#171717]"
                  style={{
                    backgroundColor: levelHex,
                    color: severityKey === "MILD" || severityKey === "MODERATE" ? "#171717" : "#FFFFFF",
                  }}
                >
                  {summary.avg_soil_moisture_pct}% AVG MOISTURE
                </span>
              </div>

              <div className="w-full h-4 bg-[#E9E6DC] border-2 border-[#171717] rounded-[6px] overflow-hidden">
                <div
                  className="h-full border-r-2 border-[#171717] transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.max(4, deficitPct))}%`,
                    backgroundColor: levelHex,
                  }}
                />
              </div>
            </div>
          </div>

          {/* 4 Compact Metric Cards */}
          <div className="grid grid-cols-2 gap-2">
            <MetricCard
              label="Soil Moisture"
              value={`${summary.avg_soil_moisture_pct}%`}
              sublabel="Root-zone 0–3cm"
              accentClass="bg-[#9BE8B2]/35"
              icon={<Droplets className="w-3.5 h-3.5 text-[#3155F5]" />}
            />
            <MetricCard
              label="Dry Spell"
              value={`${summary.avg_dry_days}d`}
              sublabel="Consecutive <1mm"
              accentClass="bg-[#F5E642]/45"
              valueClass="text-[#171717]"
              icon={<Sun className="w-3.5 h-3.5 text-[#FF8B36]" />}
            />
            <MetricCard
              label="7-Day ET0"
              value={`${summary.avg_et0_mm}mm`}
              sublabel="Penman-Monteith"
              accentClass="bg-white"
              icon={<ThermometerSun className="w-3.5 h-3.5 text-[#F05D52]" />}
            />
            <MetricCard
              label="Grid Stations"
              value={summary.total_sensors}
              sublabel="Active terrain cells"
              accentClass="bg-[#C5B8FF]/35"
              valueClass="text-[#3155F5]"
              icon={<Radio className="w-3.5 h-3.5 text-[#3155F5]" />}
            />
          </div>

          {/* Expandable Irrigation & Crop Guidelines */}
          <CollapsibleSection
            title="Irrigation & Crop Guidelines"
            icon={<Sprout className="w-4 h-4 text-[#29B56A]" />}
            badge={
              <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-[4px] bg-[#9BE8B2] border border-[#171717]">
                AGRI
              </span>
            }
            headerBg="bg-[#F5E642]/35"
            defaultOpen={true}
          >
            <div className="space-y-2 text-xs text-[#171717]">
              <div className="p-2 rounded-[8px] border-2 border-[#171717] bg-[#F5F3EB]">
                <span className="font-display text-[10px] font-bold uppercase text-[#3155F5] block mb-0.5">
                  Recommended Irrigation
                </span>
                <p className="text-[11px] leading-snug">
                  Deploy evening micro/drip irrigation to counter {summary.avg_et0_mm} mm atmospheric evaporative demand and minimize daytime losses.
                </p>
              </div>

              <div className="p-2 rounded-[8px] border-2 border-[#171717] bg-[#F5F3EB]">
                <span className="font-display text-[10px] font-bold uppercase text-[#29B56A] block mb-0.5">
                  Crop &amp; Soil Moisture Strategy
                </span>
                <p className="text-[11px] leading-snug">
                  Prioritize organic mulching across topsoil to retain root-zone moisture ({summary.avg_soil_moisture_pct}%) during {summary.avg_dry_days}-day dry spells.
                </p>
              </div>

              <div className="p-2 rounded-[8px] border-2 border-[#171717] bg-[#9BE8B2]/30">
                <span className="font-display text-[10px] font-bold uppercase text-[#171717] block mb-0.5">
                  Agronomic Status
                </span>
                <p className="text-[11px] font-medium leading-snug">
                  Regional drought rating is <b>{rawLevel}</b> with {deficitPct}% of monitored cells experiencing moisture deficit.
                </p>
              </div>
            </div>
          </CollapsibleSection>
        </>
      ) : (
        <div className="neo-card p-5 text-center text-xs font-display font-bold text-[#525252]">
          SYNCHRONIZING REGIONAL SOIL MOISTURE &amp; ET0 DATA...
        </div>
      )}

      {/* Shared Regional Territory Grid */}
      <RegionGrid
        regions={regions}
        activeRegion={activeRegion}
        onSelectRegion={onSelectRegion}
        mode="drought"
      />
    </div>
  );
}
