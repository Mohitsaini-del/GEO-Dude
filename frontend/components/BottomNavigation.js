"use client";
import React from "react";
import { Map, Waves, Sun, Route } from "lucide-react";

export default function BottomNavigation({
  activeTab,
  sheetState,
  onSelectMap,
  onSelectMode,
}) {
  const isMapFocused = sheetState === "collapsed";

  const items = [
    {
      id: "map",
      label: "Map",
      Icon: Map,
      active: isMapFocused,
      onClick: onSelectMap,
    },
    {
      id: "flood",
      label: "Flood",
      Icon: Waves,
      active: !isMapFocused && activeTab === "flood",
      onClick: () => onSelectMode("flood"),
    },
    {
      id: "drought",
      label: "Drought",
      Icon: Sun,
      active: !isMapFocused && activeTab === "drought",
      onClick: () => onSelectMode("drought"),
    },
    {
      id: "route",
      label: "Routes",
      Icon: Route,
      active: !isMapFocused && activeTab === "route",
      onClick: () => onSelectMode("route"),
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-[2400] bg-[#F5F3EB] border-t-2 border-[#171717] px-2 pt-1.5"
      style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
    >
      <div className="grid grid-cols-4 gap-1.5">
        {items.map(({ id, label, Icon, active, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 rounded-[8px] border-2 py-1.5 min-h-[48px] transition-all ${
              active
                ? "bg-[#3155F5] text-white border-[#171717] shadow-[2px_2px_0px_#171717]"
                : "bg-white text-[#171717] border-[#171717] hover:bg-[#F5E642]"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="font-display text-[10px] font-bold uppercase tracking-wide leading-none">
              {label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
