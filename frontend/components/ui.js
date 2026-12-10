"use client";
import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export function SectionDivider({ number, label, accent = "bg-[#F5E642]" }) {
  return (
    <div className="flex items-center gap-2 py-0.5">
      {number && (
        <span
          className={`px-1.5 py-0.5 text-[10px] font-mono font-bold border border-[#171717] rounded-[4px] text-[#171717] ${accent}`}
        >
          {number}
        </span>
      )}
      <span className="font-display text-[11px] font-bold uppercase tracking-wider text-[#171717] whitespace-nowrap">
        {label}
      </span>
      <div className="h-[2px] flex-1 bg-[#171717]/15" />
    </div>
  );
}

export function RiskBadge({ label, hex, textColor = "#FFFFFF", size = "sm" }) {
  const pad = size === "xs" ? "px-1.5 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]";
  return (
    <span
      className={`inline-flex items-center gap-1 font-display font-bold uppercase tracking-wide border-2 border-[#171717] rounded-[6px] ${pad}`}
      style={{ backgroundColor: hex, color: textColor }}
    >
      {label}
    </span>
  );
}

export function MetricCard({
  label,
  value,
  sublabel,
  accentClass = "bg-white",
  valueClass = "text-[#171717]",
  icon = null,
}) {
  return (
    <div
      className={`border-2 border-[#171717] rounded-[10px] shadow-[3px_3px_0px_#171717] p-2.5 ${accentClass}`}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] font-bold uppercase tracking-wide text-[#525252]">
          {label}
        </span>
        {icon}
      </div>
      <div className={`font-mono text-lg font-bold leading-tight mt-1 ${valueClass}`}>
        {value}
      </div>
      {sublabel && (
        <p className="text-[10px] text-[#525252] mt-0.5 leading-tight">{sublabel}</p>
      )}
    </div>
  );
}

export function NeoSwitch({ checked, onChange, label, icon, id }) {
  return (
    <label
      htmlFor={id}
      className="flex items-center justify-between gap-3 min-h-[44px] px-2.5 py-1.5 rounded-[8px] border-2 border-[#171717] bg-white hover:bg-[#F5F3EB] cursor-pointer transition-colors select-none"
    >
      <span className="flex items-center gap-2 text-xs font-semibold text-[#171717]">
        {icon}
        <span>{label}</span>
      </span>
      <span className="relative inline-flex items-center shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="sr-only peer"
        />
        <span
          className={`w-11 h-6 rounded-[6px] border-2 border-[#171717] transition-colors flex items-center px-0.5 ${
            checked ? "bg-[#3155F5]" : "bg-[#E9E6DC]"
          }`}
        >
          <span
            className={`w-4 h-4 rounded-[4px] border-2 border-[#171717] bg-white transition-transform duration-150 ${
              checked ? "translate-x-5 bg-[#F5E642]" : "translate-x-0"
            }`}
          />
        </span>
      </span>
    </label>
  );
}

export function CollapsibleSection({
  title,
  icon = null,
  badge = null,
  headerBg = "bg-white",
  defaultOpen = true,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-2 border-[#171717] rounded-[10px] shadow-[4px_4px_0px_#171717] bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left border-[#171717] transition-colors ${headerBg} ${
          open ? "border-b-2" : ""
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {icon}
          <span className="font-display text-xs font-bold uppercase tracking-wide text-[#171717] truncate">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {badge}
          <span className="w-6 h-6 rounded-[6px] border-2 border-[#171717] bg-white flex items-center justify-center text-[#171717]">
            {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>
        </div>
      </button>
      {open && <div className="p-3 space-y-2.5">{children}</div>}
    </div>
  );
}
