"use client";
import React from "react";
import {
  X,
  MapPin,
  Droplets,
  Wind,
  Gauge,
  Waves,
  Sun,
  AlertTriangle,
  Loader2,
  Mountain,
} from "lucide-react";
import {
  FLOOD_META,
  DROUGHT_COLORS,
  DROUGHT_BADGE_CLASSES,
} from "../lib/theme";
import { CollapsibleSection, RiskBadge } from "./ui";
import { WeatherConditionGlyph } from "./Illustrations";

export default function LocationDossier({ place, onClose }) {
  if (!place) return null;

  const floodRiskKey = (place.flood?.risk || place.nearestRisk?.risk || "low").toLowerCase();
  const floodMeta = FLOOD_META[floodRiskKey] || FLOOD_META.low;
  const droughtLevel = (place.drought?.level || "NORMAL").toUpperCase();
  const droughtHex = DROUGHT_COLORS[droughtLevel] || "#29B56A";
  const droughtBadgeClass = DROUGHT_BADGE_CLASSES[droughtLevel] || "bg-[#29B56A] text-white";

  return (
    <div className="border-2 border-[#171717] rounded-[14px] bg-[#E9E6DC] shadow-[6px_6px_0px_#171717] p-3 space-y-3">
      {/* Top Section: Name, Coords, Close Button, Weather Summary + 3 Hazard Pills */}
      <div className="bg-white border-2 border-[#171717] rounded-[10px] p-3 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="w-6 h-6 rounded-[6px] bg-[#3155F5] border-2 border-[#171717] flex items-center justify-center text-white shrink-0">
                <MapPin className="w-3.5 h-3.5" />
              </span>
              <h3 className="font-display font-bold text-sm text-[#171717] truncate">
                {place.name}
              </h3>
            </div>
            <p className="text-[11px] text-[#525252] truncate mt-1">{place.fullName}</p>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-semibold text-[#525252] mt-1">
              <span>
                {place.lat?.toFixed(3)}°N, {place.lon?.toFixed(3)}°E
              </span>
              {place.location?.elevation_m != null && (
                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#F5F3EB] border border-[#171717] text-[#171717]">
                  ALT {place.location.elevation_m}m
                </span>
              )}
              {place.location?.slope_deg > 0 && (
                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#F5F3EB] border border-[#171717] text-[#171717]">
                  SLOPE {place.location.slope_deg}°
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close location intelligence dossier"
            className="neo-btn bg-[#F5F3EB] hover:bg-[#F05D52] hover:text-white px-2 py-1 text-[11px] flex items-center gap-1 shrink-0 min-h-[34px]"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </div>

        {/* Compact Weather Summary + 3 Hazard Status Indicators */}
        {!place.loading && (
          <>
            {place.weather?.current && (
              <div className="flex items-center justify-between bg-[#F5F3EB] border-2 border-[#171717] rounded-[8px] px-2.5 py-2">
                <div className="flex items-center gap-2">
                  <WeatherConditionGlyph
                    condition={place.weather.current.condition}
                    className="w-7 h-7 shrink-0"
                  />
                  <div>
                    <span className="font-mono text-base font-bold text-[#171717]">
                      {place.weather.current.temp_c}°C
                    </span>
                    <span className="text-[11px] font-semibold text-[#525252] ml-2">
                      {place.weather.current.condition}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-bold text-[#525252]">
                  FEELS {place.weather.current.feels_like_c}°C
                </span>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1.5">
              <div className="border-2 border-[#171717] rounded-[8px] p-1.5 bg-white">
                <span className="text-[9px] font-bold uppercase text-[#525252] block">
                  Flood
                </span>
                <span
                  className="inline-block mt-0.5 px-1.5 py-0.5 rounded-[4px] border border-[#171717] font-display text-[10px] font-bold uppercase"
                  style={{
                    backgroundColor: floodMeta.hex,
                    color: floodRiskKey === "high" ? "#FFFFFF" : "#171717",
                  }}
                >
                  {floodRiskKey}
                </span>
              </div>

              <div className="border-2 border-[#171717] rounded-[8px] p-1.5 bg-white">
                <span className="text-[9px] font-bold uppercase text-[#525252] block">
                  Drought
                </span>
                <span
                  className={`inline-block mt-0.5 px-1.5 py-0.5 rounded-[4px] border border-[#171717] font-display text-[10px] font-bold uppercase ${droughtBadgeClass}`}
                >
                  {droughtLevel}
                </span>
              </div>

              <div className="border-2 border-[#171717] rounded-[8px] p-1.5 bg-white">
                <span className="text-[9px] font-bold uppercase text-[#525252] block">
                  Slide Zone
                </span>
                <span
                  className={`inline-block mt-0.5 px-1.5 py-0.5 rounded-[4px] border border-[#171717] font-mono text-[10px] font-bold uppercase ${
                    place.landslide_proximity
                      ? "bg-[#ED514A] text-white"
                      : "bg-[#9BE8B2] text-[#171717]"
                  }`}
                >
                  {place.landslide_proximity
                    ? `${place.landslide_proximity.distance_km}km`
                    : "CLEAR"}
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      {place.loading ? (
        <div className="bg-white border-2 border-[#171717] rounded-[10px] p-5 flex items-center justify-center gap-2 text-xs font-display font-bold text-[#3155F5]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>FETCHING LIVE WEATHER &amp; MULTI-HAZARD TELEMETRY...</span>
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* 1. Weather Card (Collapsible) */}
          {place.weather?.current && (
            <CollapsibleSection
              title="Weather & 7-Day Outlook"
              icon={<WeatherConditionGlyph condition={place.weather.current.condition} className="w-5 h-5" />}
              badge={
                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-[6px] bg-[#F5E642] border border-[#171717]">
                  {place.weather.current.temp_c}°C
                </span>
              }
              headerBg="bg-[#F5F3EB]"
              defaultOpen={true}
            >
              <div className="grid grid-cols-3 gap-1.5">
                <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
                  <span className="text-[9px] font-bold uppercase text-[#525252] flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-[#3155F5]" /> Humidity
                  </span>
                  <div className="font-mono text-sm font-bold text-[#171717] mt-0.5">
                    {place.weather.current.humidity_pct}%
                  </div>
                </div>
                <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
                  <span className="text-[9px] font-bold uppercase text-[#525252] flex items-center gap-1">
                    <Wind className="w-3 h-3 text-[#3155F5]" /> Wind
                  </span>
                  <div className="font-mono text-sm font-bold text-[#171717] mt-0.5">
                    {place.weather.current.wind_kmh} <span className="text-[10px]">km/h</span>
                  </div>
                </div>
                <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
                  <span className="text-[9px] font-bold uppercase text-[#525252] flex items-center gap-1">
                    <Gauge className="w-3 h-3 text-[#3155F5]" /> Pressure
                  </span>
                  <div className="font-mono text-sm font-bold text-[#171717] mt-0.5">
                    {Math.round(place.weather.current.pressure_hpa)} <span className="text-[10px]">hPa</span>
                  </div>
                </div>
              </div>

              {place.weather.daily_7d && (
                <div className="pt-1">
                  <p className="font-display text-[10px] font-bold uppercase tracking-wider text-[#525252] mb-1.5">
                    7-Day Forecast
                  </p>
                  <div className="grid grid-cols-7 gap-1 text-center">
                    {place.weather.daily_7d.map((day, idx) => {
                      const rawDay = day.day || day.day_name || `D${idx + 1}`;
                      const shortDay =
                        rawDay.toLowerCase() === "today" ? "TDY" : rawDay.slice(0, 3).toUpperCase();
                      const tMax = day.temp_max ?? day.temp_max_c;
                      const tMin = day.temp_min ?? day.temp_min_c;
                      const rainMm = day.rain_mm ?? day.rain_sum_mm ?? 0;

                      return (
                        <div
                          key={idx}
                          className="border-2 border-[#171717] rounded-[6px] bg-[#F5F3EB] p-1 flex flex-col items-center"
                        >
                          <span className="font-display text-[9px] font-bold text-[#171717] truncate w-full">
                            {shortDay}
                          </span>
                          <div className="my-0.5">
                            <WeatherConditionGlyph condition={day.condition || ""} className="w-4 h-4" />
                          </div>
                          <span className="font-mono text-[10px] font-bold text-[#171717]">
                            {tMax != null ? `${Math.round(tMax)}°` : "—"}
                          </span>
                          <span className="font-mono text-[9px] text-[#525252]">
                            {tMin != null ? `${Math.round(tMin)}°` : "—"}
                          </span>
                          <span
                            className={`font-mono text-[8px] font-bold mt-0.5 ${
                              rainMm > 0 ? "text-[#3155F5]" : "text-[#525252]/50"
                            }`}
                          >
                            {rainMm > 0 ? `${rainMm}mm` : "—"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </CollapsibleSection>
          )}

          {/* 2. Flood Analysis Card (Collapsible) */}
          {place.flood && (
            <CollapsibleSection
              title="Flood Analysis"
              icon={<Waves className="w-4 h-4 text-[#3155F5]" />}
              badge={
                <RiskBadge
                  label={`${floodRiskKey} RISK`}
                  hex={floodMeta.hex}
                  textColor={floodRiskKey === "high" ? "#FFFFFF" : "#171717"}
                  size="xs"
                />
              }
              headerBg="bg-[#C5B8FF]/35"
              defaultOpen={true}
            >
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
                  <span className="text-[9px] font-bold uppercase text-[#525252] block">
                    24H Rain
                  </span>
                  <span className="font-mono text-sm font-bold text-[#3155F5]">
                    {place.flood.rain_24h_mm}mm
                  </span>
                </div>
                <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#9BE8B2]/35">
                  <span className="text-[9px] font-bold uppercase text-[#525252] block">
                    7D Forecast
                  </span>
                  <span className="font-mono text-sm font-bold text-[#171717]">
                    {place.flood.rain_7d_mm}mm
                  </span>
                </div>
                <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#C5B8FF]/30">
                  <span className="text-[9px] font-bold uppercase text-[#525252] block">
                    30D Hist
                  </span>
                  <span className="font-mono text-sm font-bold text-[#171717]">
                    {place.flood.rain_30d_mm}mm
                  </span>
                </div>
              </div>

              {place.flood.advisory && (
                <p className="text-[11px] font-medium text-[#171717] leading-snug bg-[#F5F3EB] p-2 rounded-[8px] border-2 border-[#171717]">
                  {place.flood.advisory}
                </p>
              )}
            </CollapsibleSection>
          )}

          {/* 3. Drought Assessment Card (Collapsible) */}
          {place.drought && (
            <CollapsibleSection
              title="Drought Assessment"
              icon={<Sun className="w-4 h-4 text-[#FF8B36]" />}
              badge={
                <RiskBadge
                  label={droughtLevel}
                  hex={droughtHex}
                  textColor={droughtLevel === "MILD" || droughtLevel === "MODERATE" ? "#171717" : "#FFFFFF"}
                  size="xs"
                />
              }
              headerBg="bg-[#F5E642]/30"
              defaultOpen={true}
            >
              <div>
                <div className="flex justify-between text-[11px] font-bold text-[#171717] mb-1">
                  <span className="uppercase font-display">Drought Severity Index (DSI)</span>
                  <span className="font-mono">{place.drought.dsi_score} / 100</span>
                </div>
                <div className="w-full h-3 bg-[#E9E6DC] border-2 border-[#171717] rounded-[6px] overflow-hidden">
                  <div
                    className="h-full border-r-2 border-[#171717] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.max(4, place.drought.dsi_score))}%`,
                      backgroundColor: droughtHex,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
                  <span className="text-[9px] font-bold uppercase text-[#525252] block">
                    Soil Moist
                  </span>
                  <span className="font-mono text-sm font-bold text-[#171717]">
                    {place.drought.soil_moisture_pct}%
                  </span>
                </div>
                <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
                  <span className="text-[9px] font-bold uppercase text-[#525252] block">
                    Dry Spell
                  </span>
                  <span className="font-mono text-sm font-bold text-[#FF8B36]">
                    {place.drought.dry_days}d
                  </span>
                </div>
                <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
                  <span className="text-[9px] font-bold uppercase text-[#525252] block">
                    ET0 Demand
                  </span>
                  <span className="font-mono text-sm font-bold text-[#171717]">
                    {place.drought.et0_7d_mm}mm
                  </span>
                </div>
              </div>

              {place.drought.advisory && (
                <p className="text-[11px] font-medium text-[#171717] leading-snug bg-[#F5F3EB] p-2 rounded-[8px] border-2 border-[#171717]">
                  {place.drought.advisory}
                </p>
              )}
            </CollapsibleSection>
          )}

          {/* 4. Landslide Proximity Card (Collapsible) */}
          <CollapsibleSection
            title="Landslide Proximity"
            icon={
              place.landslide_proximity ? (
                <AlertTriangle className="w-4 h-4 text-[#ED514A]" />
              ) : (
                <Mountain className="w-4 h-4 text-[#29B56A]" />
              )
            }
            badge={
              place.landslide_proximity ? (
                <RiskBadge
                  label={`${place.landslide_proximity.distance_km} KM`}
                  hex="#ED514A"
                  textColor="#FFFFFF"
                  size="xs"
                />
              ) : (
                <RiskBadge label="NO NEARBY SLIDES" hex="#9BE8B2" textColor="#171717" size="xs" />
              )
            }
            headerBg={place.landslide_proximity ? "bg-[#F05D52]/25" : "bg-[#9BE8B2]/35"}
            defaultOpen={Boolean(place.landslide_proximity)}
          >
            {place.landslide_proximity ? (
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-[#171717]">
                    {place.landslide_proximity.name}
                  </span>
                  <span className="font-mono text-[10px] font-bold uppercase px-2 py-0.5 bg-[#ED514A] text-white border border-[#171717] rounded-[5px]">
                    {place.landslide_proximity.danger_level}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
                    <span className="text-[9px] font-bold uppercase text-[#525252] block">
                      Corridor
                    </span>
                    <span className="font-mono text-xs font-bold text-[#171717]">
                      {place.landslide_proximity.highway}
                    </span>
                  </div>
                  <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
                    <span className="text-[9px] font-bold uppercase text-[#525252] block">
                      Past Events
                    </span>
                    <span className="font-mono text-xs font-bold text-[#ED514A]">
                      {place.landslide_proximity.incidents} major slides
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-[#525252] leading-snug">
                  {place.landslide_proximity.description}
                </p>
              </div>
            ) : (
              <p className="text-[11px] font-medium text-[#171717] leading-snug">
                No chronic landslide fault funnels recorded within 35 km of this coordinate.
              </p>
            )}
          </CollapsibleSection>
        </div>
      )}
    </div>
  );
}
