"use client";
import React from "react";

/**
 * Custom Geometric GeoDude Logo:
 * Combines bold "Gi" lettering with a geometric location pin symbol.
 */
export function GeoDudeLogo({ className = "w-9 h-9" }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="8"
        fill="#3155F5"
        stroke="#171717"
        strokeWidth="2.5"
      />
      {/* Geometric "G" */}
      <path
        d="M19.5 14.5C18 12.2 15 11.6 12 12.4C8.4 13.4 6.8 17 6.8 21.2C6.8 25.6 9 29.5 13.2 29.8C17 30.1 19.6 27.6 19.6 24V21.5H14.5"
        stroke="#FFFFFF"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Location Pin forming the crown of "i" */}
      <path
        d="M28 7C24.7 7 22 9.6 22 12.8C22 16.8 28 21.8 28 21.8C28 21.8 34 16.8 34 12.8C34 9.6 31.3 7 28 7Z"
        fill="#F5E642"
        stroke="#171717"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="12.5" r="2" fill="#171717" />
      {/* Stem of "i" */}
      <line
        x1="28"
        y1="24.5"
        x2="28"
        y2="30"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const HydroWatchLogo = GeoDudeLogo;

/**
 * Geometric Environmental Illustrations
 */
export function RainIllustration({ className = "w-10 h-10" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 28H35C38.866 28 42 24.866 42 21C42 17.4 39.28 14.43 35.78 14.04C34.48 9.95 30.65 7 26.1 7C20.52 7 16 11.52 16 17.1C16 17.42 16.02 17.74 16.05 18.05C12.66 18.51 10 21.41 10 25C10 26.66 11.34 28 14 28Z"
        fill="#C5B8FF"
        stroke="#171717"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="16" y1="33" x2="13" y2="41" stroke="#3155F5" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="24" y1="33" x2="21" y2="43" stroke="#3155F5" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="32" y1="33" x2="29" y2="41" stroke="#3155F5" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function FloodIllustration({ className = "w-10 h-10" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="40" height="40" rx="8" fill="#E9E6DC" stroke="#171717" strokeWidth="2" />
      <path
        d="M14 23L24 13L34 23V31H14V23Z"
        fill="#FFFFFF"
        stroke="#171717"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect x="21" y="21" width="6" height="6" fill="#F5E642" stroke="#171717" strokeWidth="1.8" />
      <path
        d="M6 32C10 29 14 29 18 32C22 35 26 35 30 32C34 29 38 29 42 32V42H6V32Z"
        fill="#3155F5"
        stroke="#171717"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DroughtIllustration({ className = "w-10 h-10" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="18" r="8" fill="#F5E642" stroke="#171717" strokeWidth="2.3" />
      <path
        d="M24 4V7M24 29V32M10 18H13M35 18H38M14 8L16.5 10.5M31.5 25.5L34 28M34 8L31.5 10.5M16.5 25.5L14 28"
        stroke="#171717"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M8 38H40M13 38L18 44M27 38L23 44M34 38L37 43"
        stroke="#FF8B36"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MountainIllustration({ className = "w-10 h-10" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 38L18 14L27 29L33 20L44 38H4Z"
        fill="#9BE8B2"
        stroke="#171717"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M18 14L22 21L18 23L14 21L18 14Z" fill="#FFFFFF" stroke="#171717" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="36" cy="11" r="4" fill="#F5E642" stroke="#171717" strokeWidth="2" />
    </svg>
  );
}

export function LandslideIllustration({ className = "w-10 h-10" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path d="M6 40L24 8L42 40H6Z" fill="#F5E642" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="22.5" y="19" width="3" height="10" rx="1.5" fill="#171717" />
      <circle cx="24" cy="33.5" r="2" fill="#171717" />
      <circle cx="38" cy="15" r="3" fill="#ED514A" stroke="#171717" strokeWidth="1.8" />
    </svg>
  );
}

export function RouteLineArt({ className = "w-12 h-6" }) {
  return (
    <svg viewBox="0 0 64 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 12C16 4 24 20 34 12C42 5 50 17 58 12"
        stroke="#171717"
        strokeWidth="2.2"
        strokeDasharray="4 3"
        strokeLinecap="round"
      />
      <circle cx="6" cy="12" r="4" fill="#29B56A" stroke="#171717" strokeWidth="2" />
      <rect x="54" y="8" width="8" height="8" rx="2" fill="#3155F5" stroke="#171717" strokeWidth="2" />
    </svg>
  );
}

/**
 * Geometric Weather Glyph matching Open-Meteo condition text / icon
 */
export function WeatherConditionGlyph({ condition = "", className = "w-7 h-7" }) {
  const c = condition.toLowerCase();
  if (c.includes("thunder") || c.includes("storm")) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M8 20H24C26.2 20 28 18.2 28 16C28 13.9 26.4 12.2 24.4 12C23.5 9.1 20.8 7 17.5 7C13.6 7 10.5 10.1 10.5 14C8.5 14.3 7 16 7 18C7 19.1 7.9 20 8 20Z"
          fill="#C5B8FF"
          stroke="#171717"
          strokeWidth="2"
        />
        <path d="M17 19L13 25H17L15 30L21 23H17L17 19Z" fill="#F5E642" stroke="#171717" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (c.includes("rain") || c.includes("drizzle") || c.includes("shower")) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M8 19H24C26.2 19 28 17.2 28 15C28 12.9 26.4 11.2 24.4 11C23.5 8.1 20.8 6 17.5 6C13.6 6 10.5 9.1 10.5 13C8.5 13.3 7 15 7 17C7 18.1 7.9 19 8 19Z"
          fill="#FFFFFF"
          stroke="#171717"
          strokeWidth="2"
        />
        <line x1="12" y1="22" x2="10" y2="27" stroke="#3155F5" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="17" y1="22" x2="15" y2="28" stroke="#3155F5" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="22" y1="22" x2="20" y2="27" stroke="#3155F5" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (c.includes("snow")) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M8 19H24C26.2 19 28 17.2 28 15C28 12.9 26.4 11.2 24.4 11C23.5 8.1 20.8 6 17.5 6C13.6 6 10.5 9.1 10.5 13C8.5 13.3 7 15 7 17C7 18.1 7.9 19 8 19Z"
          fill="#E9E6DC"
          stroke="#171717"
          strokeWidth="2"
        />
        <circle cx="12" cy="24" r="1.8" fill="#3155F5" />
        <circle cx="17" cy="26" r="1.8" fill="#3155F5" />
        <circle cx="22" cy="24" r="1.8" fill="#3155F5" />
      </svg>
    );
  }
  if (c.includes("cloud") || c.includes("overcast") || c.includes("fog")) {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="11" cy="12" r="5" fill="#F5E642" stroke="#171717" strokeWidth="1.8" />
        <path
          d="M10 24H24C26.2 24 28 22.2 28 20C28 17.9 26.4 16.2 24.4 16C23.5 13.1 20.8 11 17.5 11C13.6 11 10.5 14.1 10.5 18C8.5 18.3 7 20 7 22C7 23.1 7.9 24 10 24Z"
          fill="#FFFFFF"
          stroke="#171717"
          strokeWidth="2"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="7" fill="#F5E642" stroke="#171717" strokeWidth="2.2" />
      <path
        d="M16 4V6.5M16 25.5V28M4 16H6.5M25.5 16H28M7.5 7.5L9.3 9.3M22.7 22.7L24.5 24.5M24.5 7.5L22.7 9.3M9.3 22.7L7.5 24.5"
        stroke="#171717"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
