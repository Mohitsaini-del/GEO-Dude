"use client";
import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, MapPin, Check } from "lucide-react";
import { STATE_ABBR, STATE_ICONS } from "../lib/theme";

export default function RegionSelector({
  regions = [],
  activeRegion,
  onSelectRegion,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const currentRegion = regions.find((r) => r.id === activeRegion);
  const abbr = STATE_ABBR[activeRegion] || activeRegion?.toUpperCase() || "IN";

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select region or state"
        className={`neo-btn flex items-center gap-1.5 bg-[#FFFFFF] text-[#171717] hover:bg-[#F5E642] ${
          compact ? "px-2.5 py-1.5 text-xs min-h-[38px]" : "px-3 py-1.5 text-xs min-h-[40px]"
        }`}
      >
        <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-mono font-bold bg-[#E9E6DC] border border-[#171717] rounded-[4px]">
          {abbr}
        </span>
        <span className="hidden md:inline max-w-[120px] truncate font-display font-bold">
          {currentRegion?.label || "Select Region"}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#171717] transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available Indian States and Union Territories"
          className="absolute right-0 mt-2 w-64 max-h-80 overflow-y-auto bg-[#FFFFFF] border-2 border-[#171717] rounded-[10px] shadow-[6px_6px_0px_#171717] p-1.5 z-[3000]"
        >
          <div className="flex items-center justify-between px-2 py-1.5 border-b-2 border-[#171717] mb-1.5 bg-[#F5F3EB] rounded-[6px]">
            <span className="font-display text-[10px] uppercase font-bold tracking-wider text-[#171717]">
              Territories ({regions.length})
            </span>
            <span className="font-mono text-[10px] font-bold text-[#3155F5]">SOI GRID</span>
          </div>
          <div className="space-y-1">
            {regions.map((r) => {
              const isSelected = activeRegion === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelectRegion(r.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] text-xs font-semibold border-2 transition-all min-h-[40px] ${
                    isSelected
                      ? "bg-[#3155F5] text-white border-[#171717] shadow-[2px_2px_0px_#171717] font-bold"
                      : "bg-white text-[#171717] border-transparent hover:border-[#171717] hover:bg-[#F5F3EB]"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="text-sm" aria-hidden="true">
                      {STATE_ICONS[r.id] || <MapPin className="w-3.5 h-3.5" />}
                    </span>
                    <span className="truncate font-display">{r.label}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-[4px] border border-[#171717] ${
                        isSelected
                          ? "bg-[#F5E642] text-[#171717]"
                          : "bg-[#E9E6DC] text-[#171717]"
                      }`}
                    >
                      {STATE_ABBR[r.id] || r.id.toUpperCase()}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
