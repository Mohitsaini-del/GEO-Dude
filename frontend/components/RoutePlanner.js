"use client";
import React from "react";
import { ArrowUpDown, Navigation, Loader2, ArrowRight, LocateFixed } from "lucide-react";
import { ROUTE_CATEGORIES } from "./RouteInspector";
import { SectionDivider } from "./ui";
import { MountainIllustration, RouteLineArt } from "./Illustrations";

export default function RoutePlanner({
  activeRouteCategory,
  onChangeRouteCategory,
  onSelectCorridor,
  routeOrigin,
  onChangeOrigin,
  routeDest,
  onChangeDest,
  onSwapRoute,
  onSubmitRoute,
  checkingRoute,
  onUseGpsOrigin,
  locatingOrigin = false,
}) {
  const currentCat =
    ROUTE_CATEGORIES.find((c) => c.category === activeRouteCategory) ||
    ROUTE_CATEGORIES[0];

  return (
    <div className="space-y-4">
      <SectionDivider number="03" label="Highway Safety" accent="bg-[#C5B8FF]" />

      {/* Road-inspired Header Banner */}
      <div className="neo-card p-3 bg-[#171717] text-white flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold tracking-tight text-[#F5E642] uppercase">
            STAY AHEAD OF THE RISK.
          </p>
          <p className="text-[11px] text-white/80 leading-snug mt-1">
            Multi-corridor scoring across live rainfall radar, slope climb, and chronic landslide zones.
          </p>
        </div>
        <MountainIllustration className="w-11 h-11 shrink-0" />
      </div>

      {/* Popular Mountain Corridors */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-display text-[11px] font-bold uppercase tracking-wider text-[#171717]">
            Popular Mountain Corridors
          </span>
          <span className="font-mono text-[10px] font-bold text-[#3155F5]">
            1-CLICK EVAL
          </span>
        </div>

        {/* Horizontal Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {ROUTE_CATEGORIES.map((cat) => {
            const isActive = activeRouteCategory === cat.category;
            return (
              <button
                key={cat.category}
                type="button"
                onClick={() => onChangeRouteCategory(cat.category)}
                aria-pressed={isActive}
                className={`px-2.5 py-1.5 rounded-[8px] border-2 border-[#171717] font-display text-[11px] font-bold whitespace-nowrap transition-all flex items-center gap-1.5 min-h-[38px] shrink-0 ${
                  isActive
                    ? "bg-[#3155F5] text-white shadow-[2px_2px_0px_#171717]"
                    : "bg-white text-[#171717] hover:bg-[#F5E642]"
                }`}
              >
                <span aria-hidden="true">{cat.icon}</span>
                <span>{cat.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Compact Corridor Cards */}
        <div className="space-y-2">
          {currentCat.routes.map((rt, idx) => (
            <div
              key={idx}
              className="neo-card-interactive p-2.5 flex items-center justify-between gap-2 bg-white"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <RouteLineArt className="w-10 h-5 shrink-0" />
                  <span className="font-display text-xs font-bold text-[#171717] truncate">
                    {rt.label}
                  </span>
                </div>
                <p className="text-[10px] text-[#525252] truncate mt-1">{rt.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onSelectCorridor(rt.origin, rt.dest)}
                className="neo-btn bg-[#F5E642] text-[#171717] px-2.5 py-1.5 text-[11px] flex items-center gap-1 shrink-0 min-h-[36px]"
              >
                <span>Evaluate</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Custom Route Form with Connected START / FINISH Nodes */}
      <form onSubmit={onSubmitRoute} className="neo-card p-3 space-y-3 bg-white">
        <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2">
          <span className="font-display text-xs font-bold uppercase text-[#171717]">
            Custom Route Planner
          </span>
          <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 bg-[#E9E6DC] border border-[#171717] rounded-[4px]">
            OSRM + RADAR
          </span>
        </div>

        <div className="relative flex gap-2.5">
          {/* Connected Node Graphic Rail */}
          <div className="flex flex-col items-center justify-between py-2.5 shrink-0" aria-hidden="true">
            <span className="w-4 h-4 rounded-full bg-[#29B56A] border-2 border-[#171717]" />
            <div className="w-[2px] flex-1 border-l-2 border-dashed border-[#171717] my-1" />
            <span className="w-4 h-4 rounded-[4px] bg-[#3155F5] border-2 border-[#171717]" />
          </div>

          <div className="flex-1 space-y-2 min-w-0">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label
                  htmlFor="route-origin-input"
                  className="inline-block font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-[4px] bg-[#9BE8B2] border border-[#171717] text-[#171717]"
                >
                  START
                </label>
                {onUseGpsOrigin && (
                  <button
                    type="button"
                    onClick={onUseGpsOrigin}
                    disabled={locatingOrigin}
                    className="inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-[4px] bg-[#F5E642] hover:bg-[#3155F5] hover:text-white border border-[#171717] text-[#171717] transition-colors disabled:opacity-60"
                    title="Use current GPS coordinates as starting point"
                  >
                    {locatingOrigin ? (
                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                    ) : (
                      <LocateFixed className="w-2.5 h-2.5" />
                    )}
                    <span>Use My GPS</span>
                  </button>
                )}
              </div>
              <input
                id="route-origin-input"
                type="text"
                value={routeOrigin}
                onChange={(e) => onChangeOrigin(e.target.value)}
                placeholder="e.g. Chandigarh, Rishikesh, Jammu"
                className="w-full rounded-[8px] border-2 border-[#171717] bg-[#F5F3EB] px-3 py-2 text-xs font-medium text-[#171717] focus:bg-white focus:border-[#3155F5] focus:outline-none min-h-[40px]"
              />
            </div>

            <div className="flex justify-end -my-1">
              <button
                type="button"
                onClick={onSwapRoute}
                title="Swap Origin and Destination"
                aria-label="Swap origin and destination"
                className="neo-btn w-9 h-9 bg-[#F5E642] text-[#171717] flex items-center justify-center"
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="route-dest-input"
                className="inline-block font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-[4px] bg-[#C5B8FF] border border-[#171717] text-[#171717] mb-1"
              >
                FINISH
              </label>
              <input
                id="route-dest-input"
                type="text"
                value={routeDest}
                onChange={(e) => onChangeDest(e.target.value)}
                placeholder="e.g. Manali, Badrinath, Srinagar"
                className="w-full rounded-[8px] border-2 border-[#171717] bg-[#F5F3EB] px-3 py-2 text-xs font-medium text-[#171717] focus:bg-white focus:border-[#3155F5] focus:outline-none min-h-[40px]"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={checkingRoute}
          className="neo-btn w-full bg-[#3155F5] text-white py-2.5 text-xs flex items-center justify-center gap-2 min-h-[44px] disabled:opacity-60"
        >
          {checkingRoute ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>ANALYZING CORRIDORS...</span>
            </>
          ) : (
            <>
              <Navigation className="w-4 h-4" />
              <span>Calculate Route Safety</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
