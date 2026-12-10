// HydroWatch India — Neo-Brutalist GIS Design System Tokens

export const PALETTE = {
  bgMain: "#F5F3EB",
  bgSecondary: "#E9E6DC",
  surface: "#FFFFFF",
  textPrimary: "#171717",
  textSecondary: "#525252",
  blue: "#3155F5",
  yellow: "#F5E642",
  orange: "#FF8B36",
  mint: "#9BE8B2",
  coral: "#F05D52",
  lavender: "#C5B8FF",
};

export const FLOOD_COLORS = {
  low: "#29B56A",
  moderate: "#F2B93B",
  high: "#ED514A",
};

export const FLOOD_META = {
  low: { label: "LOW RISK", hex: "#29B56A", bgClass: "bg-[#29B56A]", textClass: "text-[#171717]", softBg: "bg-[#9BE8B2]/35" },
  moderate: { label: "MODERATE", hex: "#F2B93B", bgClass: "bg-[#F2B93B]", textClass: "text-[#171717]", softBg: "bg-[#F5E642]/30" },
  high: { label: "HIGH ALERT", hex: "#ED514A", bgClass: "bg-[#ED514A]", textClass: "text-white", softBg: "bg-[#F05D52]/20" },
};

export const DROUGHT_COLORS = {
  NORMAL: "#29B56A",
  MILD: "#F2CF52",
  MODERATE: "#FF9B3D",
  SEVERE: "#EF654B",
  EXTREME: "#B72F40",
};

export const DROUGHT_BADGE_CLASSES = {
  NORMAL: "bg-[#29B56A] text-white",
  MILD: "bg-[#F2CF52] text-[#171717]",
  MODERATE: "bg-[#FF9B3D] text-[#171717]",
  SEVERE: "bg-[#EF654B] text-white",
  EXTREME: "bg-[#B72F40] text-white",
};

export const ROUTE_SAFETY_COLORS = {
  SAFE: "#29B56A",
  CAUTION: "#F2B93B",
  "HIGH RISK": "#ED514A",
};

export const STATE_ABBR = {
  hp: "HP",
  uk: "UK",
  jk: "J&K",
  ladakh: "LA",
  punjab: "PB",
  haryana: "HR",
  delhi: "DL",
  chandigarh: "CH",
  up: "UP",
  rajasthan: "RJ",
  assam: "AS",
  arunachal: "AR",
  bihar: "BR",
};

export const STATE_ICONS = {
  hp: "🏔️",
  uk: "🌲",
  assam: "🌿",
  punjab: "🌾",
  haryana: "🚜",
  delhi: "🏛️",
  up: "🏰",
  ladakh: "❄️",
  jk: "🏔️",
  chandigarh: "🏙️",
  rajasthan: "🐪",
  arunachal: "⛰️",
  bihar: "🌾",
};
