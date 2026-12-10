"use client";
import React, { useState } from "react";
import { Waves, Sun, Route, ChevronDown, ChevronUp } from "lucide-react";

export default function MapLegend({ mode }) {
  const [legendOpen, setLegendOpen] = useState(false);

  // Open legend by default on tablet/desktop, keep compact on mobile
  React.useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      setLegendOpen(true);
    }
  }, []);

  const title =
    mode === "flood"
      ? "Flood Risk Scale"
      : mode === "drought"
      ? "Drought Severity"
      : "Corridor Safety";

  const Icon = mode === "flood" ? Waves : mode === "drought" ? Sun : Route;

  return (
    <div className="absolute bottom-36 md:bottom-5 right-3 md:right-5 z-[1000]">
      <div className="bg-white border-2 border-[#171717] rounded-[10px] shadow-[4px_4px_0px_#171717] p-2.5 min-w-[185px] sm:min-w-[215px]">
        <div
          className={`flex items-center justify-between gap-2 ${
            legendOpen ? "pb-2 border-b-2 border-[#171717]" : ""
          }`}
        >
          <span className="font-display text-[11px] font-bold uppercase text-[#171717] flex items-center gap-1.5">
            <Icon className="w-3.5 h-3.5 text-[#3155F5]" />
            <span>{title}</span>
          </span>
          <button
            type="button"
            onClick={() => setLegendOpen(!legendOpen)}
            aria-expanded={legendOpen}
            aria-label={legendOpen ? "Collapse map legend" : "Expand map legend"}
            className="w-6 h-6 rounded-[6px] border-2 border-[#171717] bg-[#F5F3EB] hover:bg-[#F5E642] flex items-center justify-center text-[#171717] transition-colors"
          >
            {legendOpen ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {legendOpen && (
          <div className="space-y-1.5 pt-2 text-[11px]">
            {mode === "flood" && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#29B56A] border-2 border-[#171717]" />
                    <span className="font-semibold text-[#171717]">Low Risk</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#525252]">&lt; 15 mm</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#F2B93B] border-2 border-[#171717]" />
                    <span className="font-semibold text-[#171717]">Moderate</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#525252]">15–40 mm</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#ED514A] border-2 border-[#171717]" />
                    <span className="font-bold text-[#ED514A]">High Alert</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#525252]">&gt; 40 mm</span>
                </div>
              </>
            )}

            {mode === "drought" && (
              <>
                {[
                  { label: "Normal", hex: "#29B56A", range: "DSI < 25" },
                  { label: "Mild", hex: "#F2CF52", range: "25–45" },
                  { label: "Moderate", hex: "#FF9B3D", range: "45–65" },
                  { label: "Severe", hex: "#EF654B", range: "65–80" },
                  { label: "Extreme", hex: "#B72F40", range: "> 80" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <span
                        className="w-3 h-3 rounded-[3px] border-2 border-[#171717]"
                        style={{ backgroundColor: item.hex }}
                      />
                      <span className="font-semibold text-[#171717]">{item.label}</span>
                    </span>
                    <span className="font-mono text-[10px] text-[#525252]">{item.range}</span>
                  </div>
                ))}
              </>
            )}

            {mode === "route" && (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#29B56A] border-2 border-[#171717]" />
                    <span className="font-semibold text-[#171717]">Safe Route</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#525252]">&gt; 70</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#F2B93B] border-2 border-[#171717]" />
                    <span className="font-semibold text-[#171717]">Caution</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#525252]">40–70</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-[#ED514A] border-2 border-[#171717]" />
                    <span className="font-bold text-[#ED514A]">High Risk</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#525252]">&lt; 40</span>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t-2 border-[#171717]/15 text-[10px] font-mono">
                  <span className="text-[#171717] font-bold">● START / ■ END</span>
                  <span className="text-[#ED514A] font-bold">▲ SLIDES</span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
