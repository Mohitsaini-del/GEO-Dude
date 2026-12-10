"use client";
import React from "react";
import {
  TrendingUp,
  CloudRain,
  Scale,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";

export const ROUTE_CATEGORIES = [
  {
    category: "Himachal Pradesh",
    shortLabel: "Himachal",
    icon: "🏔️",
    routes: [
      { origin: "Chandigarh", dest: "Manali", label: "Chandigarh → Manali", desc: "NH-3 Kiratpur–Nerchowk–Pandoh corridor" },
      { origin: "Kalka", dest: "Shimla", label: "Kalka → Shimla", desc: "NH-5 Parwanoo Himalayan expressway" },
      { origin: "Shimla", dest: "Kaza", label: "Shimla → Kaza", desc: "NH-505 Kinnaur–Spiti high transit" },
    ],
  },
  {
    category: "Uttarakhand (Char Dham)",
    shortLabel: "Uttarakhand",
    icon: "🌲",
    routes: [
      { origin: "Rishikesh", dest: "Badrinath", label: "Rishikesh → Badrinath", desc: "NH-7 Devprayag, Rudraprayag, Joshimath" },
      { origin: "Rishikesh", dest: "Kedarnath", label: "Rishikesh → Kedarnath", desc: "NH-107 Mandakini valley corridor" },
      { origin: "Dehradun", dest: "Mussoorie", label: "Dehradun → Mussoorie", desc: "Queen of Hills scenic climb" },
      { origin: "Haridwar", dest: "Gangotri", label: "Haridwar → Gangotri", desc: "NH-34 Bhagirathi river route" },
    ],
  },
  {
    category: "J&K & Ladakh",
    shortLabel: "J&K & Ladakh",
    icon: "❄️",
    routes: [
      { origin: "Jammu", dest: "Srinagar", label: "Jammu → Srinagar", desc: "NH-44 Ramban, Banihal & Qazigund" },
      { origin: "Srinagar", dest: "Leh", label: "Srinagar → Leh", desc: "NH-1 Zoji La Pass & Dras valley" },
      { origin: "Leh", dest: "Nubra Valley", label: "Leh → Nubra", desc: "Khardung La high-altitude pass" },
    ],
  },
  {
    category: "Plains & Foothills",
    shortLabel: "Plains & Foothills",
    icon: "🚜",
    routes: [
      { origin: "Delhi", dest: "Chandigarh", label: "Delhi → Chandigarh", desc: "NH-44 Grand Trunk Highway" },
      { origin: "Delhi", dest: "Dehradun", label: "Delhi → Dehradun", desc: "NH-334 Mohand & Dat Kali tunnel" },
    ],
  },
];

export function SubScoreGauges({ subScores }) {
  if (!subScores) return null;

  const items = [
    {
      label: "Weather Risk",
      weight: "40%",
      score: subScores.weather ?? 85,
      desc: "Precipitation sum & antecedent soil saturation",
    },
    {
      label: "Geological Stability",
      weight: "35%",
      score: subScores.geological ?? 75,
      desc: "Chronic landslide funnels & fault proximity",
    },
    {
      label: "Terrain & High Passes",
      weight: "25%",
      score: subScores.terrain ?? 65,
      desc: "Slope angles & high-altitude pass exposure",
    },
  ];

  const getColor = (s) => (s >= 70 ? "#29B56A" : s >= 40 ? "#F2B93B" : "#ED514A");

  return (
    <div className="neo-card p-3 space-y-2.5 bg-white">
      <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2">
        <span className="font-display text-xs font-bold uppercase text-[#171717] flex items-center gap-1.5">
          <Scale className="w-4 h-4 text-[#3155F5]" />
          Multi-Factor Breakdown
        </span>
        <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 bg-[#E9E6DC] border border-[#171717] rounded-[4px]">
          WEIGHTED
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((it, idx) => {
          const barHex = getColor(it.score);
          return (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-display font-bold text-[#171717] flex items-center gap-1.5">
                  <span>{it.label}</span>
                  <span className="font-mono text-[9px] px-1 py-0.2 bg-[#F5F3EB] border border-[#171717] rounded-[4px]">
                    {it.weight}
                  </span>
                </span>
                <span className="font-mono font-bold text-[#171717]">{it.score} / 100</span>
              </div>

              <div className="w-full h-3 bg-[#E9E6DC] border-2 border-[#171717] rounded-[6px] overflow-hidden">
                <div
                  className="h-full border-r-2 border-[#171717] transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(4, it.score))}%`, backgroundColor: barHex }}
                />
              </div>

              <p className="text-[10px] text-[#525252] leading-tight">{it.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ElevationProfileChart({ profile, minElevation, maxElevation, totalClimb }) {
  if (!profile || profile.length < 2) return null;

  const width = 320;
  const height = 114;
  const padLeft = 36;
  const padRight = 12;
  const padTop = 18;
  const padBottom = 22;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const totalKm = profile[profile.length - 1].km || 1;
  const minAlt = minElevation ?? Math.min(...profile.map((p) => p.elevation_m || 300));
  const maxAlt = maxElevation ?? Math.max(...profile.map((p) => p.elevation_m || 2000));
  const altSpan = Math.max(100, maxAlt - minAlt);

  const points = profile.map((p) => {
    const x = padLeft + (p.km / totalKm) * chartW;
    const y = padTop + chartH - (((p.elevation_m || minAlt) - minAlt) / altSpan) * chartH;
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, ...p };
  });

  const pathD = points.reduce(
    (acc, pt, idx) => (idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`),
    ""
  );
  const areaD = `${pathD} L ${points[points.length - 1].x} ${padTop + chartH} L ${points[0].x} ${padTop + chartH} Z`;
  const peak = points.reduce((max, p) => (p.elevation_m > max.elevation_m ? p : max), points[0]);
  const midAlt = Math.round((minAlt + maxAlt) / 2);

  return (
    <div className="border-2 border-[#171717] rounded-[10px] shadow-[4px_4px_0px_#171717] bg-[#171717] text-white p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-xs font-bold uppercase text-[#F5E642] flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4" />
          Elevation Profile
        </span>
        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-[5px] bg-[#29B56A] text-[#171717] border border-white/20">
          +{totalClimb || 0}m CLIMB
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-28" role="img" aria-label="Route elevation cross-section">
          <defs>
            <linearGradient id="neoElevGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3155F5" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#3155F5" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Elevation Axis Grid & Labels */}
          <line x1={padLeft} y1={padTop} x2={padLeft + chartW} y2={padTop} stroke="#404040" strokeDasharray="3,3" strokeWidth="1" />
          <text x={padLeft - 4} y={padTop + 3} fill="#A3A3A3" fontSize="8" fontFamily="monospace" textAnchor="end">
            {maxAlt}m
          </text>

          <line x1={padLeft} y1={padTop + chartH / 2} x2={padLeft + chartW} y2={padTop + chartH / 2} stroke="#333333" strokeDasharray="2,3" strokeWidth="1" />
          <text x={padLeft - 4} y={padTop + chartH / 2 + 3} fill="#737373" fontSize="8" fontFamily="monospace" textAnchor="end">
            {midAlt}m
          </text>

          <line x1={padLeft} y1={padTop + chartH} x2={padLeft + chartW} y2={padTop + chartH} stroke="#525252" strokeWidth="1.2" />
          <text x={padLeft - 4} y={padTop + chartH + 3} fill="#A3A3A3" fontSize="8" fontFamily="monospace" textAnchor="end">
            {minAlt}m
          </text>

          {/* Fill Area */}
          <path d={areaD} fill="url(#neoElevGrad)" />

          {/* Base Line */}
          <path d={pathD} fill="none" stroke="#9BE8B2" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

          {/* Steep Segment Overlay (> 15% slope) */}
          {points.map((pt, idx) => {
            if (idx === 0) return null;
            const prev = points[idx - 1];
            const isSteep = pt.slope_pct > 15 || prev.slope_pct > 15;
            if (!isSteep) return null;
            return (
              <line
                key={`seg-${idx}`}
                x1={prev.x}
                y1={prev.y}
                x2={pt.x}
                y2={pt.y}
                stroke="#ED514A"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            );
          })}

          {/* Steep Grade Nodes */}
          {points.map((pt, idx) => {
            const isSteep = pt.slope_pct > 15;
            return (
              <circle
                key={`pt-${idx}`}
                cx={pt.x}
                cy={pt.y}
                r={isSteep ? 3.4 : 2}
                fill={isSteep ? "#ED514A" : "#9BE8B2"}
                stroke="#171717"
                strokeWidth="1"
              >
                <title>{`km ${pt.km}: ${pt.elevation_m}m (${pt.slope_pct}% slope)`}</title>
              </circle>
            );
          })}

          {/* Highest Elevation Peak Marker */}
          <circle cx={peak.x} cy={peak.y} r="4.5" fill="#F5E642" stroke="#171717" strokeWidth="1.5" />
          <text
            x={Math.min(width - 28, Math.max(padLeft + 28, peak.x))}
            y={Math.max(10, peak.y - 7)}
            fill="#F5E642"
            fontSize="8.5"
            fontWeight="bold"
            fontFamily="monospace"
            textAnchor="middle"
          >
            PEAK {peak.elevation_m}m
          </text>

          {/* Distance Axis */}
          <text x={padLeft} y={height - 4} fill="#A3A3A3" fontSize="8" fontFamily="monospace">
            0 km
          </text>
          <text x={padLeft + chartW / 2} y={height - 4} fill="#A3A3A3" fontSize="8" fontFamily="monospace" textAnchor="middle">
            {Math.round(totalKm / 2)} km
          </text>
          <text x={padLeft + chartW} y={height - 4} fill="#A3A3A3" fontSize="8" fontFamily="monospace" textAnchor="end">
            {Math.round(totalKm)} km
          </text>
        </svg>
      </div>

      <div className="flex items-center justify-between text-[10px] pt-1.5 border-t border-white/15 font-mono">
        <span className="text-[#A3A3A3]">
          MIN <b className="text-white">{minElevation}m</b>
        </span>
        <span className="text-[#F5E642]">
          MAX <b>{maxElevation}m</b>
        </span>
        <span className="flex items-center gap-1.5 text-[#ED514A] font-bold">
          <span className="w-2.5 h-2.5 rounded-[2px] bg-[#ED514A] inline-block" />
          STEEP &gt;15%
        </span>
      </div>
    </div>
  );
}

export function RouteWeatherForecast({ forecast }) {
  if (!forecast || forecast.length === 0) return null;

  return (
    <div className="neo-card p-3 space-y-2.5 bg-white">
      <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2">
        <span className="font-display text-xs font-bold uppercase text-[#171717] flex items-center gap-1.5">
          <CloudRain className="w-4 h-4 text-[#3155F5]" />
          7-Day Corridor Rainfall
        </span>
        <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 bg-[#C5B8FF] border border-[#171717] rounded-[4px]">
          RADAR
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {forecast.map((item, idx) => {
          const rain = item.rain_mm || 0;
          const barColor =
            rain > 20 ? "bg-[#ED514A]" : rain >= 5 ? "bg-[#F2B93B]" : "bg-[#29B56A]";
          const barHeightPct = Math.min(100, Math.max(15, (rain / 35) * 100));

          return (
            <div
              key={idx}
              className={`flex flex-col items-center justify-between p-1 rounded-[8px] border-2 border-[#171717] text-center ${
                idx === 0 ? "bg-[#F5E642]/45" : "bg-[#F5F3EB]"
              }`}
            >
              <span className="font-display text-[9px] font-bold text-[#171717] truncate w-full">
                {idx === 0 ? "NOW" : item.label.slice(0, 3).toUpperCase()}
              </span>

              <div className="w-full flex items-end justify-center h-10 my-1 bg-white border border-[#171717] rounded-[4px] p-0.5">
                <div
                  className={`w-full rounded-[2px] border border-[#171717] transition-all ${barColor}`}
                  style={{ height: `${barHeightPct}%` }}
                  title={`${rain} mm rainfall`}
                />
              </div>

              <span className="font-mono text-[9px] font-bold text-[#171717]">
                {rain}mm
              </span>
              <span className="font-mono text-[8px] text-[#525252]">
                {Math.round(item.temp_c)}°
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RouteHazardsMilestones({ hazards }) {
  if (!hazards || hazards.length === 0) {
    return (
      <div className="border-2 border-[#171717] rounded-[10px] shadow-[4px_4px_0px_#171717] bg-[#9BE8B2] p-3 flex items-center gap-2.5 text-[#171717]">
        <span className="w-8 h-8 rounded-[8px] border-2 border-[#171717] bg-white flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5 text-[#29B56A]" />
        </span>
        <div>
          <p className="font-display text-xs font-bold uppercase">
            Zero Chronic Landslide Hotspots
          </p>
          <p className="text-[11px] font-medium mt-0.5">
            This highway alignment clears all officially tracked active slide funnels.
          </p>
        </div>
      </div>
    );
  }

  const sorted = [...hazards].sort((a, b) => (a.km_mark || 0) - (b.km_mark || 0));

  return (
    <div className="neo-card p-3 space-y-2.5 bg-[#F05D52]/15">
      <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2">
        <span className="font-display text-xs font-bold uppercase text-[#171717] flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 text-[#ED514A]" />
          Landslide Milestones ({sorted.length})
        </span>
        <span className="font-mono text-[9px] font-bold px-2 py-0.5 rounded-[5px] bg-[#ED514A] text-white border border-[#171717] uppercase">
          HAZARD ZONES
        </span>
      </div>

      <div className="space-y-2">
        {sorted.map((hz, idx) => (
          <div
            key={idx}
            className="border-2 border-[#171717] rounded-[8px] bg-white p-2.5 shadow-[2px_2px_0px_#171717] space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#171717] text-[#F5E642] font-mono text-[10px] font-bold shrink-0">
                  KM {Math.round(hz.km_mark)}
                </span>
                <span className="font-display text-xs font-bold text-[#171717] truncate">
                  {hz.name}
                </span>
              </div>
              <span className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-[4px] bg-[#ED514A] text-white border border-[#171717] shrink-0">
                {hz.danger_level}
              </span>
            </div>

            <p className="text-[11px] text-[#525252] leading-snug">{hz.description}</p>

            <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-[#171717]/15">
              <span className="font-bold text-[#171717]">{hz.highway}</span>
              <span className="font-bold text-[#ED514A]">
                {hz.incidents} recorded slides
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RouteAdvisoriesCard({ advisories }) {
  if (!advisories || advisories.length === 0) return null;

  return (
    <div className="neo-card p-3 space-y-2.5 bg-white">
      <div className="flex items-center justify-between border-b-2 border-[#171717] pb-2">
        <span className="font-display text-xs font-bold uppercase text-[#171717] flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-[#3155F5]" />
          Driving Advisories
        </span>
        <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 bg-[#F5E642] border border-[#171717] rounded-[4px]">
          PROTOCOL
        </span>
      </div>

      <ul className="space-y-1.5 text-[11px] text-[#171717]">
        {advisories.map((adv, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2 bg-[#F5F3EB] p-2 rounded-[8px] border-2 border-[#171717]"
          >
            <span className="font-mono text-[10px] font-bold px-1 bg-[#171717] text-white rounded-[3px] shrink-0 mt-0.5">
              0{idx + 1}
            </span>
            <span className="leading-snug font-medium">{adv}</span>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-2 gap-2 pt-1">
        <a
          href="tel:112"
          className="neo-btn bg-[#ED514A] text-white p-2 flex flex-col justify-center min-h-[48px]"
        >
          <span className="text-[9px] font-mono uppercase opacity-90 flex items-center gap-1">
            <PhoneCall className="w-3 h-3" /> Emergency SOS
          </span>
          <span className="font-mono text-xs font-bold mt-0.5">112 / 1070</span>
        </a>
        <a
          href="tel:01902252119"
          className="neo-btn bg-[#F5E642] text-[#171717] p-2 flex flex-col justify-center min-h-[48px]"
        >
          <span className="text-[9px] font-mono uppercase flex items-center gap-1">
            <PhoneCall className="w-3 h-3" /> BRO Road Control
          </span>
          <span className="font-mono text-xs font-bold mt-0.5">01902-252119</span>
        </a>
      </div>
    </div>
  );
}
