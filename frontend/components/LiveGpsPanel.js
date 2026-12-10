"use client";
import React from "react";
import {
  Navigation,
  Square,
  LocateFixed,
  Volume2,
  VolumeX,
  AlertTriangle,
  CheckCircle2,
  Compass,
  Gauge,
} from "lucide-react";

export default function LiveGpsPanel({
  gpsTracking,
  onStartGps,
  onStopGps,
  gpsFollow,
  onToggleGpsFollow,
  voiceAlerts,
  onToggleVoiceAlerts,
  gpsPos,
  gpsError,
  gpsTelemetry,
  selectedRoute,
}) {
  const severity = gpsTelemetry?.alertSeverity || "CLEAR";
  const nextHazard = gpsTelemetry?.nextHazard;

  const alertCardClass =
    severity === "CRITICAL"
      ? "bg-[#ED514A] text-white"
      : severity === "WARNING"
      ? "bg-[#F5E642] text-[#171717]"
      : "bg-[#9BE8B2] text-[#171717]";

  return (
    <div className="neo-card p-3 space-y-3 bg-white">
      <div className="flex items-center justify-between gap-2 border-b-2 border-[#171717] pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-7 h-7 rounded-[6px] border-2 border-[#171717] flex items-center justify-center shrink-0 ${
              gpsTracking ? "bg-[#3155F5] text-white" : "bg-[#E9E6DC] text-[#171717]"
            }`}
          >
            <Navigation className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-xs font-bold uppercase text-[#171717] truncate">
              Live GPS Road Tracker
            </h3>
            <p className="font-mono text-[9px] text-[#525252] truncate">
              {gpsTracking ? "REAL-TIME DEVICE TELEMETRY" : "GOOGLE-MAPS STYLE FOLLOW"}
            </p>
          </div>
        </div>

        <span
          className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded-[5px] border-2 border-[#171717] shrink-0 ${
            gpsTracking ? "bg-[#29B56A] text-white" : "bg-[#E9E6DC] text-[#171717]"
          }`}
        >
          {gpsTracking ? "ACTIVE" : "IDLE"}
        </span>
      </div>

      {/* Primary Action Buttons */}
      <div className="flex items-center gap-2">
        {!gpsTracking ? (
          <button
            type="button"
            onClick={onStartGps}
            className="neo-btn flex-1 bg-[#3155F5] text-white py-2 px-3 text-xs flex items-center justify-center gap-2 min-h-[42px]"
          >
            <Navigation className="w-4 h-4" />
            <span>Start Live GPS Tracking</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onStopGps}
              className="neo-btn flex-1 bg-[#ED514A] text-white py-2 px-3 text-xs flex items-center justify-center gap-1.5 min-h-[42px]"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop GPS</span>
            </button>

            <button
              type="button"
              onClick={onToggleGpsFollow}
              title={gpsFollow ? "Auto-follow active" : "Re-center on live GPS"}
              aria-pressed={gpsFollow}
              className={`neo-btn px-2.5 py-2 text-xs flex items-center gap-1 min-h-[42px] ${
                gpsFollow
                  ? "bg-[#3155F5] text-white"
                  : "bg-[#F5E642] text-[#171717]"
              }`}
            >
              <LocateFixed className="w-4 h-4" />
              <span>{gpsFollow ? "Locked" : "Center"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleVoiceAlerts}
              title={voiceAlerts ? "Mute hazard voice alerts" : "Enable hazard voice alerts"}
              aria-label={voiceAlerts ? "Mute hazard voice alerts" : "Enable hazard voice alerts"}
              aria-pressed={voiceAlerts}
              className={`neo-btn w-10 h-[42px] flex items-center justify-center ${
                voiceAlerts
                  ? "bg-[#9BE8B2] text-[#171717]"
                  : "bg-[#E9E6DC] text-[#525252]"
              }`}
            >
              {voiceAlerts ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </>
        )}
      </div>

      {gpsError && (
        <div
          role="alert"
          className="border-2 border-[#171717] rounded-[8px] bg-[#ED514A]/15 p-2 text-[11px] font-semibold text-[#171717]"
        >
          {gpsError}
        </div>
      )}

      {/* Live Telemetry & Hazard Proximity */}
      {gpsTracking && gpsPos && (
        <div className="space-y-2.5">
          {/* Speed, Accuracy, Heading & Corridor Match */}
          <div className="grid grid-cols-3 gap-1.5 font-mono">
            <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
              <span className="text-[9px] font-bold uppercase text-[#525252] flex items-center gap-1">
                <Gauge className="w-3 h-3 text-[#3155F5]" /> Speed
              </span>
              <div className="text-sm font-bold text-[#171717] mt-0.5">
                {gpsPos.speedKmh ?? 0} <span className="text-[10px]">km/h</span>
              </div>
            </div>

            <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
              <span className="text-[9px] font-bold uppercase text-[#525252] flex items-center gap-1">
                <Compass className="w-3 h-3 text-[#3155F5]" /> Heading
              </span>
              <div className="text-sm font-bold text-[#171717] mt-0.5">
                {gpsPos.heading != null ? `${Math.round(gpsPos.heading)}°` : "—"}
              </div>
            </div>

            <div className="border-2 border-[#171717] rounded-[8px] p-2 bg-[#F5F3EB]">
              <span className="text-[9px] font-bold uppercase text-[#525252] block">
                GPS Fix
              </span>
              <div className="text-sm font-bold text-[#171717] mt-0.5">
                ±{Math.round(gpsPos.accuracy || 0)}m
              </div>
            </div>
          </div>

          {/* Route Progress when Route is Active */}
          {gpsTelemetry?.hasRoute && selectedRoute && (
            <div className="border-2 border-[#171717] rounded-[8px] p-2.5 bg-[#F5F3EB] space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                <span
                  className={`px-1.5 py-0.5 rounded-[4px] border border-[#171717] ${
                    gpsTelemetry.isOnCorridor
                      ? "bg-[#9BE8B2] text-[#171717]"
                      : "bg-[#F5E642] text-[#171717]"
                  }`}
                >
                  {gpsTelemetry.isOnCorridor
                    ? "ON CORRIDOR"
                    : `${gpsTelemetry.offRouteKm} KM FROM ROUTE`}
                </span>
                <span className="text-[#171717]">
                  {gpsTelemetry.remainingKm} km left • ~{gpsTelemetry.etaRemainingHrs}h
                </span>
              </div>

              <div className="w-full h-2.5 bg-white border border-[#171717] rounded-[4px] overflow-hidden">
                <div
                  className="h-full bg-[#3155F5] border-r border-[#171717] transition-all duration-300"
                  style={{ width: `${Math.max(4, gpsTelemetry.progressPct)}%` }}
                />
              </div>
            </div>
          )}

          {/* Live Upcoming Landslide Alert */}
          {nextHazard && (
            <div
              className={`border-2 border-[#171717] rounded-[8px] p-2.5 flex items-start justify-between gap-2 ${alertCardClass}`}
            >
              <div className="flex items-start gap-2 min-w-0">
                {severity === "CLEAR" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="font-display text-[11px] font-bold uppercase leading-tight truncate">
                    {severity === "CRITICAL"
                      ? `SLIDE ZONE AHEAD: ${nextHazard.hotspot.name}`
                      : severity === "WARNING"
                      ? `APPROACHING HAZARD: ${nextHazard.hotspot.name}`
                      : `NEAREST SLIDE ZONE: ${nextHazard.hotspot.name}`}
                  </div>
                  <p className="font-mono text-[10px] mt-0.5 opacity-90">
                    {nextHazard.hotspot.highway} • {nextHazard.hotspot.danger_level.toUpperCase()}
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-[5px] border border-[#171717] bg-white text-[#171717] shrink-0">
                {nextHazard.distanceKm} km
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
