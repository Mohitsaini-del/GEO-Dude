"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Waves,
  Sun,
  Route,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  Radio,
  AlertTriangle,
} from "lucide-react";
import { GeoDudeLogo } from "./Illustrations";
import RegionSelector from "./RegionSelector";

export default function Header({
  sidebarOpen,
  onToggleSidebar,
  activeTab,
  onChangeTab,
  regions,
  activeRegion,
  onSelectRegion,
  highAlertCount = 0,
  droughtLevel = null,
  hotspotCount = 0,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const navItems = [
    { id: "flood", label: "Flood Risk", Icon: Waves },
    { id: "drought", label: "Drought Watch", Icon: Sun },
    { id: "route", label: "Highway Safety", Icon: Route },
  ];

  const currentRegionObj = regions.find((r) => r.id === activeRegion);

  return (
    <header className="h-14 md:h-16 bg-[#F5F3EB] border-b-2 border-[#171717] px-3 md:px-4 flex items-center justify-between gap-2 z-[2500] shrink-0 relative">
      {/* LEFT SECTION: Sidebar Toggle + Brand + LIVE */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          title={sidebarOpen ? "Hide Dashboard Panel" : "Open Dashboard Panel"}
          className="hidden md:flex neo-btn w-10 h-10 bg-white items-center justify-center text-[#171717] hover:bg-[#F5E642] shrink-0"
        >
          {sidebarOpen ? (
            <PanelLeftClose className="w-5 h-5" />
          ) : (
            <PanelLeftOpen className="w-5 h-5" />
          )}
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <GeoDudeLogo className="w-9 h-9 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm sm:text-base tracking-tight text-[#171717] uppercase truncate">
                Geo<span className="text-[#3155F5]">Dude</span>
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[6px] text-[10px] font-mono font-bold bg-[#9BE8B2] text-[#171717] border-2 border-[#171717] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#171717] animate-pulse" />
                LIVE
              </span>
            </div>
            <p className="hidden lg:block text-[10px] font-mono uppercase tracking-wide text-[#525252] leading-none mt-0.5">
              Environmental Intelligence &amp; Terrain GIS
            </p>
          </div>
        </div>
      </div>

      {/* CENTER SECTION: Segmented Mode Switcher (Desktop & Tablet) */}
      <nav
        aria-label="Monitoring modes"
        className="hidden md:flex items-center gap-1.5 bg-[#E9E6DC] p-1 rounded-[10px] border-2 border-[#171717]"
      >
        {navItems.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] font-display text-xs font-bold border-2 transition-all duration-150 min-h-[36px] ${
                isActive
                  ? "bg-[#3155F5] text-white border-[#171717] shadow-[3px_3px_0px_#171717]"
                  : "bg-[#F5F3EB] text-[#171717] border-[#171717] hover:bg-[#F5E642]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">{label}</span>
              <span className="lg:hidden">{label.split(" ")[0]}</span>
            </button>
          );
        })}
      </nav>

      {/* RIGHT SECTION: Region Selector + ECMWF Status + Notifications */}
      <div className="flex items-center gap-2 shrink-0">
        <RegionSelector
          regions={regions}
          activeRegion={activeRegion}
          onSelectRegion={onSelectRegion}
        />

        <div
          className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] bg-[#FFFFFF] border-2 border-[#171717] text-[11px] font-mono font-bold text-[#171717]"
          title="Live ECMWF / Open-Meteo telemetry feed active"
        >
          <Radio className="w-3.5 h-3.5 text-[#29B56A]" />
          <span>ECMWF LIVE</span>
        </div>

        {/* Notification Alert Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Live telemetry alerts"
            aria-expanded={notifOpen}
            className="neo-btn relative w-10 h-10 bg-white flex items-center justify-center text-[#171717] hover:bg-[#F5E642]"
          >
            <Bell className="w-4 h-4" />
            {highAlertCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 px-1 min-w-[18px] h-[18px] rounded-[5px] bg-[#ED514A] text-white border-2 border-[#171717] font-mono text-[9px] font-bold flex items-center justify-center">
                {highAlertCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white border-2 border-[#171717] rounded-[10px] shadow-[6px_6px_0px_#171717] p-3 z-[3000] space-y-2.5">
              <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2">
                <span className="font-display text-xs font-bold uppercase text-[#171717] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#FF8B36]" />
                  Telemetry Bulletins
                </span>
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-[#F5E642] border border-[#171717] rounded-[4px]">
                  {currentRegionObj?.label || activeRegion?.toUpperCase()}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div className="p-2 rounded-[8px] border-2 border-[#171717] bg-[#F5F3EB] flex items-center justify-between">
                  <span className="font-semibold text-[#171717]">High Flood Cells</span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded-[5px] border border-[#171717] ${
                      highAlertCount > 0
                        ? "bg-[#ED514A] text-white"
                        : "bg-[#29B56A] text-white"
                    }`}
                  >
                    {highAlertCount} active
                  </span>
                </div>

                {droughtLevel && (
                  <div className="p-2 rounded-[8px] border-2 border-[#171717] bg-[#F5F3EB] flex items-center justify-between">
                    <span className="font-semibold text-[#171717]">Drought Status</span>
                    <span className="font-mono font-bold px-2 py-0.5 rounded-[5px] border border-[#171717] bg-[#F5E642] text-[#171717]">
                      {droughtLevel}
                    </span>
                  </div>
                )}

                <div className="p-2 rounded-[8px] border-2 border-[#171717] bg-[#F5F3EB] flex items-center justify-between">
                  <span className="font-semibold text-[#171717]">Tracked Slide Zones</span>
                  <span className="font-mono font-bold text-[#3155F5]">
                    {hotspotCount} hotspots
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
