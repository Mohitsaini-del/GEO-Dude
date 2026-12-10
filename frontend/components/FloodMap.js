"use client";
import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Circle,
  CircleMarker,
  GeoJSON,
  Popup,
  Marker,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Plus, Minus, PanelLeftOpen, LocateFixed, Navigation, AlertTriangle, Square } from "lucide-react";
import {
  FLOOD_COLORS,
  DROUGHT_COLORS,
  ROUTE_SAFETY_COLORS,
} from "../lib/theme";
import MapToolbar from "./MapToolbar";
import MapLegend from "./MapLegend";

function MapViewController({
  activeRegion,
  activeTab,
  center,
  zoom,
  searchResult,
  routeResult,
  basemapStyle,
  sidebarOpen,
  gpsTracking,
  gpsFollow,
  gpsPos,
  onPauseGpsFollow,
}) {
  const map = useMap();
  const lastSearchIdRef = useRef(null);
  const lastRegionRef = useRef(null);
  const lastRouteKeyRef = useRef(null);
  const wasFollowingRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 220);
    return () => clearTimeout(timer);
  }, [map, activeTab, basemapStyle, sidebarOpen]);

  useEffect(() => {
    const handleResize = () => {
      map.invalidateSize();
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [map]);

  // Pause GPS auto-follow if user drags the map manually (Google Maps UX)
  useEffect(() => {
    const handleDragStart = () => {
      if (gpsTracking && gpsFollow && onPauseGpsFollow) {
        onPauseGpsFollow();
      }
    };
    map.on("dragstart", handleDragStart);
    return () => map.off("dragstart", handleDragStart);
  }, [map, gpsTracking, gpsFollow, onPauseGpsFollow]);

  // Smooth Google-Maps-style camera lock onto live GPS location
  useEffect(() => {
    if (gpsTracking && gpsFollow && gpsPos) {
      if (!wasFollowingRef.current) {
        wasFollowingRef.current = true;
        const targetZoom = Math.max(map.getZoom(), 15);
        map.flyTo([gpsPos.lat, gpsPos.lon], targetZoom, { duration: 0.9 });
      } else {
        map.panTo([gpsPos.lat, gpsPos.lon], { animate: true, duration: 0.6 });
      }
    } else if (!gpsFollow || !gpsTracking) {
      wasFollowingRef.current = false;
    }
  }, [gpsTracking, gpsFollow, gpsPos, map]);

  useEffect(() => {
    if (searchResult && searchResult.id && searchResult.id !== lastSearchIdRef.current) {
      lastSearchIdRef.current = searchResult.id;
      map.flyTo([searchResult.lat, searchResult.lon], 13, { duration: 1.2 });
    }
  }, [searchResult, map]);

  useEffect(() => {
    if (activeRegion && activeRegion !== lastRegionRef.current) {
      lastRegionRef.current = activeRegion;
      if (activeTab !== "route" && center && center.length === 2) {
        map.flyTo(center, zoom, { duration: 1.0 });
      }
    }
  }, [activeRegion, activeTab, center, zoom, map]);

  useEffect(() => {
    if (activeTab === "route" && routeResult && routeResult.routes && routeResult.routes.length > 0) {
      const routeKey = `${routeResult.origin}-${routeResult.destination}-${routeResult.routes.length}`;
      if (routeKey !== lastRouteKeyRef.current) {
        lastRouteKeyRef.current = routeKey;
        try {
          const allCoords = [];
          routeResult.routes.forEach((rt) => {
            rt.geometry.coordinates.forEach((c) => allCoords.push([c[1], c[0]]));
          });
          const bounds = L.latLngBounds(allCoords);
          map.fitBounds(bounds, { padding: [50, 50], animate: true });
        } catch (e) {}
      }
    }
  }, [activeTab, routeResult, map]);

  return null;
}

function CustomZoomControls({
  hasTopLeftButton,
  gpsTracking,
  gpsFollow,
  onGpsControlClick,
}) {
  const map = useMap();

  return (
    <div
      className={`absolute left-3 z-[1000] flex flex-col gap-1.5 transition-all top-3 ${
        hasTopLeftButton ? "md:top-16" : "md:top-3"
      }`}
    >
      <button
        type="button"
        onClick={() => map.zoomIn()}
        aria-label="Zoom in"
        title="Zoom in"
        className="neo-btn w-11 h-11 bg-white text-[#171717] hover:bg-[#F5E642] flex items-center justify-center"
      >
        <Plus className="w-5 h-5 stroke-[2.5]" />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label="Zoom out"
        title="Zoom out"
        className="neo-btn w-11 h-11 bg-white text-[#171717] hover:bg-[#F5E642] flex items-center justify-center"
      >
        <Minus className="w-5 h-5 stroke-[2.5]" />
      </button>

      {/* Google-Maps-style GPS Locate / Follow Lock Button */}
      <button
        type="button"
        onClick={onGpsControlClick}
        aria-label={
          !gpsTracking
            ? "Start live GPS location tracking"
            : gpsFollow
            ? "Following live GPS location"
            : "Re-center map on live GPS"
        }
        title={
          !gpsTracking
            ? "Track My Live Location"
            : gpsFollow
            ? "Following Live GPS"
            : "Re-center on My Location"
        }
        className={`neo-btn w-11 h-11 mt-1.5 flex items-center justify-center ${
          !gpsTracking
            ? "bg-white text-[#171717] hover:bg-[#F5E642]"
            : gpsFollow
            ? "bg-[#3155F5] text-white"
            : "bg-[#F5E642] text-[#171717]"
        }`}
      >
        <LocateFixed className="w-5 h-5 stroke-[2.3]" />
      </button>
    </div>
  );
}

function GridDotPopup({ feature }) {
  const [lat, lon] = [feature.geometry.coordinates[1], feature.geometry.coordinates[0]];
  const [localPlace, setLocalPlace] = useState(feature.properties?.area || null);
  const [localSub, setLocalSub] = useState(feature.properties?.sub_area || null);

  useEffect(() => {
    let isMounted = true;
    const fetchDetailedArea = async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=13`,
          { headers: { "Accept-Language": "en" } }
        );
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data && data.address) {
            const addr = data.address;
            const townOrVillage =
              addr.village || addr.suburb || addr.town || addr.city || addr.hamlet || addr.county;
            const district = addr.state_district || addr.county || addr.state;
            if (townOrVillage && district) {
              setLocalPlace(townOrVillage);
              setLocalSub(`${district} • ${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`);
            } else if (townOrVillage) {
              setLocalPlace(townOrVillage);
            }
          }
        }
      } catch (e) {}
    };

    fetchDetailedArea();
    return () => {
      isMounted = false;
    };
  }, [lat, lon]);

  const displayName =
    localPlace || feature.properties?.area || `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`;
  const displaySub = localSub || feature.properties?.sub_area || "Survey Grid Point";
  const risk = feature.properties?.risk || "low";
  const hex = FLOOD_COLORS[risk] || "#29B56A";

  return (
    <div className="text-xs space-y-2 p-1 min-w-[220px] text-[#171717]">
      <div className="border-b-2 border-[#171717] pb-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display font-bold text-sm truncate">{displayName}</p>
          <span
            className="px-2 py-0.5 rounded-[5px] border border-[#171717] font-display text-[10px] font-bold uppercase"
            style={{ backgroundColor: hex, color: risk === "high" ? "#FFFFFF" : "#171717" }}
          >
            {risk}
          </span>
        </div>
        <p className="font-mono text-[10px] text-[#525252] truncate mt-0.5">{displaySub}</p>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <div className="rounded-[6px] bg-[#F5F3EB] p-1.5 border border-[#171717]">
          <p className="text-[9px] font-bold uppercase text-[#525252]">7-Day Rain</p>
          <p className="font-mono font-bold text-[#3155F5] text-xs mt-0.5">
            {feature.properties.rain_7d} mm
          </p>
        </div>
        <div className="rounded-[6px] bg-[#F5F3EB] p-1.5 border border-[#171717]">
          <p className="text-[9px] font-bold uppercase text-[#525252]">Elevation</p>
          <p className="font-mono font-bold text-[#171717] text-xs mt-0.5">
            {feature.properties.elevation} m
          </p>
        </div>
      </div>

      <div className="space-y-1 text-[11px] font-mono">
        {feature.properties.rain_30d != null && (
          <div className="flex justify-between">
            <span className="text-[#525252]">30D Accum:</span>
            <span className="font-bold">{feature.properties.rain_30d} mm</span>
          </div>
        )}
        {feature.properties.slope != null && (
          <div className="flex justify-between">
            <span className="text-[#525252]">Terrain Slope:</span>
            <span className="font-bold">{feature.properties.slope}°</span>
          </div>
        )}
      </div>
    </div>
  );
}

function DroughtDotPopup({ feature }) {
  const [lat, lon] = [feature.geometry.coordinates[1], feature.geometry.coordinates[0]];
  const p = feature.properties || {};
  const hex = DROUGHT_COLORS[p.drought_level] || "#FF9B3D";
  const isLight = p.drought_level === "MILD" || p.drought_level === "MODERATE";

  return (
    <div className="text-xs space-y-2 p-1 min-w-[230px] text-[#171717]">
      <div className="border-b-2 border-[#171717] pb-1.5">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display font-bold text-sm truncate">
            {p.area || `${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`}
          </p>
          <span
            className="px-2 py-0.5 rounded-[5px] border border-[#171717] font-display text-[10px] font-bold uppercase"
            style={{ backgroundColor: hex, color: isLight ? "#171717" : "#FFFFFF" }}
          >
            {p.drought_level}
          </span>
        </div>
        <p className="font-mono text-[10px] text-[#525252] mt-0.5">
          {p.sub_area || "Drought Grid Station"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <div className="rounded-[6px] bg-[#F5E642]/45 p-1.5 border border-[#171717]">
          <p className="text-[9px] font-bold uppercase text-[#525252]">DSI Score</p>
          <p className="font-mono font-bold text-[#171717] text-xs mt-0.5">
            {p.dsi_score} / 100
          </p>
        </div>
        <div className="rounded-[6px] bg-[#F5F3EB] p-1.5 border border-[#171717]">
          <p className="text-[9px] font-bold uppercase text-[#525252]">Soil Moisture</p>
          <p
            className={`font-mono font-bold text-xs mt-0.5 ${
              p.soil_moisture_pct < 15 ? "text-[#ED514A]" : "text-[#171717]"
            }`}
          >
            {p.soil_moisture_pct}%
          </p>
        </div>
      </div>

      <div className="space-y-1 text-[11px] font-mono">
        <div className="flex justify-between">
          <span className="text-[#525252]">Dry Days:</span>
          <span className="font-bold text-[#FF8B36]">{p.dry_days} days</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#525252]">7D ET0 Demand:</span>
          <span className="font-bold">{p.et0_7d} mm</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#525252]">Net Balance:</span>
          <span className={`font-bold ${p.net_balance_mm < 0 ? "text-[#ED514A]" : "text-[#29B56A]"}`}>
            {p.net_balance_mm} mm
          </span>
        </div>
      </div>

      {p.advisory && (
        <div className="p-2 rounded-[6px] bg-[#F5F3EB] border border-[#171717] text-[10px] leading-snug">
          <b>Advisory:</b> {p.advisory}
        </div>
      )}
    </div>
  );
}

function hexToRgba(hex, alpha) {
  let c = hex.replace("#", "");
  if (c.length === 3) c = c.split("").map((x) => x + x).join("");
  const num = parseInt(c, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function ZoomTracker({ onZoomChange }) {
  const map = useMap();
  useEffect(() => {
    onZoomChange(map.getZoom());
    const handleZoom = () => onZoomChange(map.getZoom());
    map.on("zoomend", handleZoom);
    return () => map.off("zoomend", handleZoom);
  }, [map, onZoomChange]);
  return null;
}

function MeteorologicalRadarSurface({
  features,
  mode,
  visible = true,
  opacity = 0.85,
}) {
  const map = useMap();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!visible || !features || features.length === 0) {
      if (canvasRef.current && canvasRef.current.parentNode) {
        canvasRef.current.parentNode.removeChild(canvasRef.current);
        canvasRef.current = null;
      }
      return;
    }

    let pane = map.getPane("radarPane");
    if (!pane) {
      pane = map.createPane("radarPane");
      pane.style.zIndex = "350";
      pane.style.pointerEvents = "none";
    }

    let canvas = canvasRef.current;
    if (!canvas) {
      canvas = L.DomUtil.create("canvas", "meteorological-radar-surface");
      canvas.style.position = "absolute";
      canvas.style.pointerEvents = "none";
      canvas.style.filter = "blur(12px)";
      canvas.style.transformOrigin = "50% 50%";
      pane.appendChild(canvas);
      canvasRef.current = canvas;
    }

    canvas.style.opacity = opacity;

    const render = () => {
      if (!canvas || !map) return;
      const size = map.getSize();
      const topLeft = map.containerPointToLayerPoint([0, 0]);

      canvas.width = size.x;
      canvas.height = size.y;
      L.DomUtil.setPosition(canvas, topLeft);

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, size.x, size.y);

      const zoom = map.getZoom();
      const baseRadius = Math.max(34, Math.min(115, Math.pow(2, zoom - 4) * 15.5));

      features.forEach((f) => {
        const coords = f.geometry?.coordinates;
        if (!coords || coords.length < 2) return;
        const [lon, lat] = coords;

        const pt = map.latLngToContainerPoint([lat, lon]);
        if (
          pt.x < -baseRadius * 1.5 ||
          pt.x > size.x + baseRadius * 1.5 ||
          pt.y < -baseRadius * 1.5 ||
          pt.y > size.y + baseRadius * 1.5
        ) {
          return;
        }

        let hex = "#29B56A";
        let weight = 0.85;

        if (mode === "drought") {
          const dsi = f.properties?.dsi_score ?? 20;
          if (dsi >= 80) {
            hex = "#B72F40";
            weight = 0.95;
          } else if (dsi >= 65) {
            hex = "#EF654B";
            weight = 0.9;
          } else if (dsi >= 45) {
            hex = "#FF9B3D";
            weight = 0.85;
          } else if (dsi >= 25) {
            hex = "#F2CF52";
            weight = 0.8;
          } else {
            hex = "#29B56A";
            weight = 0.75;
          }
        } else if (mode === "flood") {
          const risk = f.properties?.risk || "low";
          if (risk === "high") {
            hex = "#ED514A";
            weight = 0.95;
          } else if (risk === "moderate") {
            hex = "#F2B93B";
            weight = 0.85;
          } else {
            hex = "#29B56A";
            weight = 0.75;
          }
        }

        const radGrad = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, baseRadius);
        radGrad.addColorStop(0, hexToRgba(hex, 0.82 * weight));
        radGrad.addColorStop(0.35, hexToRgba(hex, 0.6 * weight));
        radGrad.addColorStop(0.7, hexToRgba(hex, 0.24 * weight));
        radGrad.addColorStop(1, hexToRgba(hex, 0));

        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, baseRadius, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    render();

    map.on("move", render);
    map.on("zoom", render);
    map.on("resize", render);

    return () => {
      map.off("move", render);
      map.off("zoom", render);
      map.off("resize", render);
      if (canvas && canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
        canvasRef.current = null;
      }
    };
  }, [map, features, mode, opacity, visible]);

  return null;
}

export default function FloodMap({
  grid,
  extent,
  boundary,
  indiaMap = null,
  show,
  center = [23.5, 78.5],
  zoom = 5,
  searchResult = null,
  onClearSearch = () => {},
  hotspots = [],
  routeResult = null,
  selectedRouteId = 1,
  onSelectRouteId = () => {},
  onSelectState = () => {},
  mode = "flood",
  droughtGrid = null,
  activeRegion = "hp",
  activeTab = "flood",
  sidebarOpen = true,
  onToggleSidebar = () => {},
  gpsTracking = false,
  gpsFollow = true,
  gpsPos = null,
  gpsTrail = [],
  gpsTelemetry = null,
  onStartGps = () => {},
  onStopGps = () => {},
  onToggleGpsFollow = () => {},
  onPauseGpsFollow = () => {},
}) {
  const [icons, setIcons] = useState({ custom: null, landslide: null, origin: null, dest: null });
  const [basemapStyle, setBasemapStyle] = useState("canvas");
  const [presentationMode, setPresentationMode] = useState("radar");
  const [currentZoom, setCurrentZoom] = useState(zoom);

  // Build directional Google-Maps-style GPS navigation puck rotated by heading
  const gpsHeading = gpsPos?.heading ?? 0;
  const gpsPuckIcon = gpsPos
    ? L.divIcon({
        className: "bg-transparent",
        html: `<div style="position:relative; width:44px; height:44px; display:flex; align-items:center; justify-content:center;">
          <div style="position:absolute; width:38px; height:38px; border-radius:9999px; background:rgba(49,85,245,0.22); border:2px solid rgba(49,85,245,0.5);"></div>
          <div style="transform: rotate(${Math.round(gpsHeading)}deg); transition: transform 0.3s ease; display:flex; flex-direction:column; align-items:center;">
            <div style="width:0; height:0; border-left:7px solid transparent; border-right:7px solid transparent; border-bottom:12px solid #3155F5; margin-bottom:-2px; filter:drop-shadow(0 -1px 0 #171717);"></div>
            <div style="width:18px; height:18px; border-radius:9999px; background:#3155F5; border:3px solid #FFFFFF; box-shadow:0 0 0 2px #171717;"></div>
          </div>
        </div>`,
        iconSize: [44, 44],
        iconAnchor: [22, 22],
        popupAnchor: [0, -20],
      })
    : null;

  const handleGpsControlClick = () => {
    if (!gpsTracking) {
      onStartGps();
    } else {
      onToggleGpsFollow();
    }
  };

  useEffect(() => {
    try {
      const cIcon = new L.DivIcon({
        className: "bg-transparent",
        html: `<div style="width:28px; height:28px; border-radius:8px; background:#3155F5; border:2px solid #171717; box-shadow:3px 3px 0px #171717; display:flex; align-items:center; justify-content:center; color:#F5E642; font-weight:900; font-size:14px;">★</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
      });

      const lIcon = new L.DivIcon({
        className: "bg-transparent",
        html: `<div style="background:#ED514A; color:#FFFFFF; border-radius:6px; width:26px; height:26px; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:900; box-shadow:2px 2px 0px #171717; border:2px solid #171717; cursor:pointer;">▲</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        popupAnchor: [0, -13],
      });

      const oIcon = new L.DivIcon({
        className: "bg-transparent",
        html: `<div style="display:flex; align-items:center; gap:4px; background:#29B56A; color:#171717; font-weight:800; font-size:10px; padding:3px 8px; border-radius:6px; box-shadow:3px 3px 0px #171717; border:2px solid #171717; white-space:nowrap; cursor:pointer; font-family:monospace;">
          <span>●</span><span>START</span>
        </div>`,
        iconSize: [76, 26],
        iconAnchor: [38, 13],
        popupAnchor: [0, -14],
      });

      const dIcon = new L.DivIcon({
        className: "bg-transparent",
        html: `<div style="display:flex; align-items:center; gap:4px; background:#3155F5; color:#FFFFFF; font-weight:800; font-size:10px; padding:3px 8px; border-radius:6px; box-shadow:3px 3px 0px #171717; border:2px solid #171717; white-space:nowrap; cursor:pointer; font-family:monospace;">
          <span>■</span><span>FINISH</span>
        </div>`,
        iconSize: [78, 26],
        iconAnchor: [39, 13],
        popupAnchor: [0, -14],
      });

      setIcons({ custom: cIcon, landslide: lIcon, origin: oIcon, dest: dIcon });
    } catch (e) {}
  }, []);

  const showOpenDashboardBtn = !sidebarOpen;

  return (
    <div className="relative w-full h-full min-h-[420px] overflow-hidden">
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        doubleClickZoom={true}
        touchZoom={true}
        dragging={true}
        zoomControl={false}
        style={{ height: "100%", width: "100%", minHeight: "420px" }}
      >
        {basemapStyle === "canvas" ? (
          <TileLayer
            key="esri-canvas"
            attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            maxNativeZoom={16}
            maxZoom={19}
          />
        ) : basemapStyle === "satellite" ? (
          <TileLayer
            key="esri-satellite"
            attribution="Tiles &copy; Esri &mdash; Maxar, Earthstar Geographics, CNES/Airbus DS"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            maxNativeZoom={18}
            maxZoom={19}
          />
        ) : (
          <TileLayer
            key="esri-topo"
            attribution="Tiles &copy; Esri &mdash; DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, Esri Japan"
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
            maxNativeZoom={18}
            maxZoom={19}
          />
        )}

        <MapViewController
          activeRegion={activeRegion}
          activeTab={activeTab}
          center={center}
          zoom={zoom}
          searchResult={searchResult}
          routeResult={routeResult}
          basemapStyle={basemapStyle}
          sidebarOpen={sidebarOpen}
          gpsTracking={gpsTracking}
          gpsFollow={gpsFollow}
          gpsPos={gpsPos}
          onPauseGpsFollow={onPauseGpsFollow}
        />

        <ZoomTracker onZoomChange={setCurrentZoom} />

        {/* Custom Neo-Brutalist Vertically Stacked Zoom + GPS Locate Controls */}
        <CustomZoomControls
          hasTopLeftButton={showOpenDashboardBtn}
          gpsTracking={gpsTracking}
          gpsFollow={gpsFollow}
          onGpsControlClick={handleGpsControlClick}
        />

        {/* Live GPS Accuracy Halo, Breadcrumb Trail & Directional Navigation Puck */}
        {gpsTracking && gpsPos && (
          <>
            <Circle
              center={[gpsPos.lat, gpsPos.lon]}
              radius={Math.min(Math.max(gpsPos.accuracy || 25, 15), 500)}
              pathOptions={{
                color: "#3155F5",
                weight: 1.5,
                fillColor: "#3155F5",
                fillOpacity: 0.16,
              }}
            />
            {gpsTrail.length > 1 && (
              <Polyline
                positions={gpsTrail}
                pathOptions={{
                  color: "#3155F5",
                  weight: 4,
                  opacity: 0.85,
                  dashArray: "6, 6",
                }}
              />
            )}
            {gpsPuckIcon && (
              <Marker position={[gpsPos.lat, gpsPos.lon]} icon={gpsPuckIcon} zIndexOffset={1200}>
                <Popup autoPan={false}>
                  <div className="text-xs space-y-2 p-1 min-w-[205px] text-[#171717]">
                    <div className="flex items-center justify-between border-b-2 border-[#171717] pb-1.5">
                      <span className="font-display font-bold text-sm text-[#3155F5]">
                        Live GPS Position
                      </span>
                      <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded-[4px] bg-[#29B56A] text-white border border-[#171717]">
                        LIVE
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                      <div className="bg-[#F5F3EB] p-1.5 rounded-[6px] border border-[#171717]">
                        <span className="text-[#525252] block text-[9px]">SPEED</span>
                        <b>{gpsPos.speedKmh ?? 0} km/h</b>
                      </div>
                      <div className="bg-[#F5F3EB] p-1.5 rounded-[6px] border border-[#171717]">
                        <span className="text-[#525252] block text-[9px]">ACCURACY</span>
                        <b>±{Math.round(gpsPos.accuracy || 0)} m</b>
                      </div>
                    </div>
                    <p className="font-mono text-[10px] text-[#525252]">
                      {gpsPos.lat.toFixed(5)}°N, {gpsPos.lon.toFixed(5)}°E
                    </p>
                    {gpsTelemetry?.nextHazard && (
                      <div className="p-1.5 rounded-[6px] bg-[#F5E642] border border-[#171717] text-[10px] font-bold">
                        Nearest slide: {gpsTelemetry.nextHazard.hotspot.name} ({gpsTelemetry.nextHazard.distanceKm} km)
                      </div>
                    )}
                  </div>
                </Popup>
              </Marker>
            )}
          </>
        )}

        {/* Continuous Meteorological Radar Surface */}
        {(presentationMode === "radar" || presentationMode === "hybrid") && (
          <MeteorologicalRadarSurface
            features={mode === "drought" ? droughtGrid?.features : mode === "flood" ? grid?.features : null}
            mode={mode}
            opacity={presentationMode === "radar" ? 0.85 : 0.72}
            visible={mode !== "route"}
          />
        )}

        {/* Searched Location Marker & Neo-Brutalist Popup */}
        {searchResult && icons.custom && (
          <Marker position={[searchResult.lat, searchResult.lon]} icon={icons.custom}>
            <Popup autoPan={false}>
              <div className="text-xs space-y-2 p-1 min-w-[235px] max-w-[265px] text-[#171717]">
                <div className="border-b-2 border-[#171717] pb-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display font-bold text-sm truncate">
                      {searchResult.name}
                    </p>
                    {searchResult.weather?.current && (
                      <span className="font-mono font-bold bg-[#F5E642] border border-[#171717] px-1.5 py-0.5 rounded-[5px] text-[11px] shrink-0">
                        {searchResult.weather.current.temp_c}°C
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#525252] truncate mt-0.5">
                    {searchResult.fullName}
                  </p>
                </div>

                {searchResult.weather?.current && (
                  <div className="bg-[#F5F3EB] p-1.5 rounded-[6px] border border-[#171717] flex items-center justify-between text-[10px]">
                    <span className="font-bold">{searchResult.weather.current.condition}</span>
                    <span className="font-mono text-[#525252]">
                      {searchResult.weather.current.humidity_pct}% RH • {searchResult.weather.current.wind_kmh} km/h
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="bg-[#F5F3EB] p-1.5 rounded-[6px] border border-[#171717]">
                    <div className="text-[9px] uppercase font-bold text-[#525252]">Flood</div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span
                        className="px-1.5 py-0.5 rounded-[4px] border border-[#171717] text-[9px] font-bold uppercase"
                        style={{
                          backgroundColor:
                            FLOOD_COLORS[searchResult.flood?.risk || searchResult.nearestRisk?.risk] || "#29B56A",
                          color:
                            (searchResult.flood?.risk || searchResult.nearestRisk?.risk) === "high"
                              ? "#FFFFFF"
                              : "#171717",
                        }}
                      >
                        {searchResult.flood?.risk || searchResult.nearestRisk?.risk || "LOW"}
                      </span>
                      <span className="font-mono text-[10px] font-bold">
                        {searchResult.flood ? `${searchResult.flood.rain_7d_mm}mm` : `${searchResult.nearestRisk?.rain_7d || 0}mm`}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#F5F3EB] p-1.5 rounded-[6px] border border-[#171717]">
                    <div className="text-[9px] uppercase font-bold text-[#525252]">Drought</div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span
                        className="px-1.5 py-0.5 rounded-[4px] border border-[#171717] text-[9px] font-bold uppercase text-white"
                        style={{
                          backgroundColor: DROUGHT_COLORS[searchResult.drought?.level] || "#29B56A",
                        }}
                      >
                        {searchResult.drought?.level || "NORMAL"}
                      </span>
                      {searchResult.drought && (
                        <span className="font-mono text-[10px] font-bold">
                          {searchResult.drought.soil_moisture_pct}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {(searchResult.location?.elevation_m || searchResult.nearestRisk?.elevation) && (
                  <div className="flex justify-between items-center font-mono text-[10px] text-[#525252]">
                    <span>
                      ALT: <b className="text-[#171717]">{searchResult.location?.elevation_m || searchResult.nearestRisk?.elevation}m</b>
                    </span>
                    <span>
                      SLOPE: <b className="text-[#171717]">{searchResult.location?.slope_deg || 0}°</b>
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={onClearSearch}
                  className="neo-btn w-full bg-[#F5F3EB] hover:bg-[#F05D52] hover:text-white py-1.5 text-[11px] text-center"
                >
                  Clear Location Pin
                </button>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Historical Landslide Hotspots */}
        {mode !== "drought" &&
          show.hotspots &&
          icons.landslide &&
          hotspots.map((hp) => (
            <Marker key={hp.id} position={[hp.lat, hp.lon]} icon={icons.landslide}>
              <Popup autoPan={false}>
                <div className="text-xs space-y-1.5 p-1 min-w-[210px] text-[#171717]">
                  <div className="border-b-2 border-[#171717] pb-1.5 flex items-center justify-between gap-2">
                    <p className="font-display font-bold text-[#ED514A] text-sm truncate">
                      {hp.name}
                    </p>
                    <span className="px-1.5 py-0.5 rounded-[4px] bg-[#ED514A] text-white border border-[#171717] font-mono font-bold uppercase text-[9px] shrink-0">
                      {hp.danger_level}
                    </span>
                  </div>
                  <p className="font-mono font-bold text-[11px]">Highway: {hp.highway}</p>
                  <p className="text-[#525252] text-[11px] leading-snug">{hp.description}</p>
                  <p className="font-mono text-[10px] text-[#171717] font-bold bg-[#F5E642]/50 p-1.5 rounded-[6px] border border-[#171717]">
                    {hp.incidents} major events recorded
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Multi-Route Polylines (Ranked comparison) */}
        {mode === "route" &&
          routeResult &&
          routeResult.routes &&
          routeResult.routes.map((rt) => {
            const latlngs = rt.geometry.coordinates.map((c) => [c[1], c[0]]);
            const isSelected = rt.route_id === selectedRouteId;
            const isRank1 = rt.rank === 1;
            const routeColor = ROUTE_SAFETY_COLORS[rt.safety_status] || "#29B56A";

            return (
              <Polyline
                key={rt.route_id}
                positions={latlngs}
                eventHandlers={{
                  click: () => onSelectRouteId && onSelectRouteId(rt.route_id),
                }}
                pathOptions={{
                  color: isSelected ? routeColor : "#525252",
                  weight: isSelected ? 7 : 4,
                  opacity: isSelected ? 0.96 : 0.45,
                  dashArray: isSelected ? null : "6, 8",
                }}
              >
                <Popup autoPan={false}>
                  <div className="text-xs space-y-2 p-1 min-w-[220px] text-[#171717]">
                    <div className="flex items-center justify-between gap-2 border-b-2 border-[#171717] pb-1.5">
                      <p className="font-display font-bold text-sm flex items-center gap-1.5">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-[4px] border border-[#171717] bg-[#3155F5] text-white font-mono text-[10px]">
                          #{rt.rank}
                        </span>
                        <span>{rt.label}</span>
                      </p>
                      <span
                        className="px-2 py-0.5 rounded-[4px] border border-[#171717] text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor: routeColor,
                          color: rt.safety_status === "CAUTION" ? "#171717" : "#FFFFFF",
                        }}
                      >
                        {rt.safety_status}
                      </span>
                    </div>

                    <p className="text-[#525252] text-[11px]">Via {rt.corridor}</p>
                    <div className="grid grid-cols-2 gap-1 font-mono text-[10px]">
                      <div>DIST: <b>{rt.distance_km} km</b></div>
                      <div>ETA: <b>~{rt.duration_hrs}h</b></div>
                      <div>SLOPE: <b>{rt.avg_slope_deg}°</b></div>
                      <div>PEAK: <b>{rt.max_elevation_m}m</b></div>
                    </div>

                    <div className="flex justify-between border-t border-[#171717]/20 pt-1.5 font-mono text-[11px]">
                      <span>SAFETY SCORE:</span>
                      <b className="text-[#3155F5]">{rt.safety_score} / 100</b>
                    </div>

                    {rt.hazards_detected > 0 && (
                      <p className="text-white font-bold text-[10px] bg-[#ED514A] p-1.5 rounded-[6px] border border-[#171717]">
                        Crosses {rt.hazards_detected} chronic landslide zones
                      </p>
                    )}
                    {isRank1 && (
                      <span className="block text-center font-display font-bold text-[#171717] bg-[#9BE8B2] border border-[#171717] px-2 py-1 rounded-[6px] text-[10px]">
                        HIGHEST SAFETY RANKING
                      </span>
                    )}
                  </div>
                </Popup>
              </Polyline>
            );
          })}

        {/* Start Point Marker */}
        {mode === "route" && routeResult && routeResult.origin && icons.origin && (
          <Marker position={[routeResult.origin.lat, routeResult.origin.lon]} icon={icons.origin}>
            <Popup autoPan={false}>
              <div className="text-xs space-y-1 p-1 min-w-[180px] text-[#171717]">
                <div className="font-display font-bold border-b-2 border-[#171717] pb-1 text-[#29B56A]">
                  START: {routeResult.origin.name}
                </div>
                <p className="text-[11px] text-[#525252]">Route origin coordinate.</p>
                <p className="text-[10px] font-mono text-[#525252]">
                  {routeResult.origin.lat.toFixed(4)}°N, {routeResult.origin.lon.toFixed(4)}°E
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Destination Point Marker */}
        {mode === "route" && routeResult && routeResult.destination && icons.dest && (
          <Marker
            position={[routeResult.destination.lat, routeResult.destination.lon]}
            icon={icons.dest}
          >
            <Popup autoPan={false}>
              <div className="text-xs space-y-1 p-1 min-w-[180px] text-[#171717]">
                <div className="font-display font-bold border-b-2 border-[#171717] pb-1 text-[#3155F5]">
                  FINISH: {routeResult.destination.name}
                </div>
                <p className="text-[11px] text-[#525252]">Route destination coordinate.</p>
                <p className="text-[10px] font-mono text-[#525252]">
                  {routeResult.destination.lat.toFixed(4)}°N, {routeResult.destination.lon.toFixed(4)}°E
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Highway Hazard Markers along Selected Route */}
        {mode === "route" &&
          routeResult &&
          (() => {
            const activeRoute =
              routeResult.routes?.find((r) => r.route_id === selectedRouteId) ||
              routeResult.routes?.[0];
            if (!activeRoute || !activeRoute.hazard_details) return null;

            return activeRoute.hazard_details.map((hz, idx) => {
              const hzIcon = L.divIcon({
                className: "bg-transparent",
                html: `<div style="display:flex; align-items:center; gap:3px; background:#ED514A; color:#FFFFFF; font-weight:800; font-size:10px; padding:2px 6px; border-radius:6px; box-shadow:2px 2px 0px #171717; border:2px solid #171717; cursor:pointer; font-family:monospace;">
                  <span>▲</span><span>KM ${Math.round(hz.km_mark)}</span>
                </div>`,
                iconSize: [68, 24],
                iconAnchor: [34, 12],
                popupAnchor: [0, -12],
              });

              return (
                <Marker
                  key={`route-hz-${hz.id || idx}-${hz.km_mark}`}
                  position={[hz.lat, hz.lon]}
                  icon={hzIcon}
                >
                  <Popup autoPan={false}>
                    <div className="text-xs space-y-1.5 p-1 min-w-[215px] text-[#171717]">
                      <div className="flex items-center justify-between gap-2 border-b-2 border-[#171717] pb-1">
                        <span className="font-display font-bold text-[#ED514A] text-xs">
                          {hz.name}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-[4px] bg-[#ED514A] text-white border border-[#171717] font-mono font-bold uppercase text-[9px]">
                          {hz.danger_level}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span>Milestone:</span>
                        <b className="bg-[#F5E642] px-1.5 py-0.5 rounded-[4px] border border-[#171717]">
                          KM {hz.km_mark}
                        </b>
                      </div>
                      <p className="text-[11px] text-[#525252]">{hz.description}</p>
                      <p className="text-[10px] font-mono font-bold bg-[#F5F3EB] p-1.5 rounded-[6px] border border-[#171717]">
                        {hz.incidents} events • {hz.highway} ({hz.proximity_km} km)
                      </p>
                    </div>
                  </Popup>
                </Marker>
              );
            });
          })()}

        {/* Full India Political Map (All States & UTs) */}
        {show.indiaPolitical && indiaMap && (
          <GeoJSON
            key="india-political-all"
            data={indiaMap}
            style={() => ({
              color: "#171717",
              weight: 1.2,
              opacity: 0.65,
              fillColor: "#F5F3EB",
              fillOpacity: 0.14,
            })}
            onEachFeature={(feature, layer) => {
              const stateName = feature.properties?.NAME_1 || feature.properties?.st_nm || "State";
              layer.bindTooltip(stateName, {
                permanent: false,
                direction: "center",
              });
              layer.on({
                mouseover: (e) => {
                  e.target.setStyle({
                    fillColor: "#3155F5",
                    fillOpacity: 0.22,
                    weight: 2.2,
                    color: "#3155F5",
                  });
                },
                mouseout: (e) => {
                  e.target.setStyle({
                    color: "#171717",
                    weight: 1.2,
                    fillColor: "#F5F3EB",
                    fillOpacity: 0.14,
                  });
                },
              });

              layer.bindPopup(
                () => {
                  const container = document.createElement("div");
                  container.className = "text-xs p-1 space-y-2 min-w-[175px]";
                  container.innerHTML = `
                  <div style="border-bottom:2px solid #171717; padding-bottom:6px;">
                    <p style="font-weight:700; color:#171717; font-size:13px; margin:0;">${stateName}</p>
                    <p style="font-size:10px; color:#525252; font-family:monospace; margin:2px 0 0 0;">OFFICIAL SOI BOUNDARY</p>
                  </div>
                  <button id="btn-switch-state" style="width:100%; background:#3155F5; color:#FFFFFF; font-weight:700; padding:7px 10px; border-radius:8px; border:2px solid #171717; box-shadow:3px 3px 0px #171717; font-size:11px; cursor:pointer;">
                    View Live Risk Data →
                  </button>
                `;
                  const btn = container.querySelector("#btn-switch-state");
                  if (btn) {
                    btn.onclick = (e) => {
                      e.stopPropagation();
                      onSelectState(stateName);
                      layer.closePopup();
                    };
                  }
                  return container;
                },
                { autoPan: false }
              );
            }}
          />
        )}

        {/* Selected State Active Boundary Outline */}
        {show.boundary && boundary && (
          <GeoJSON
            key={`bnd-${JSON.stringify(boundary).slice(0, 30)}`}
            data={boundary}
            style={{
              color: mode === "drought" ? "#FF8B36" : "#3155F5",
              weight: 2.8,
              opacity: 0.95,
              fillColor: mode === "drought" ? "#F5E642" : "#3155F5",
              fillOpacity: 0.05,
            }}
          />
        )}

        {/* Flood extent polygons (Assam historical) */}
        {show.extent && extent && (
          <GeoJSON
            key={JSON.stringify(extent).slice(0, 40)}
            data={extent}
            style={{ color: "#3155F5", weight: 1.5, fillOpacity: 0.35 }}
          />
        )}

        {/* Flood Risk Grid Markers */}
        {mode === "flood" &&
          show.risk &&
          (presentationMode === "stations" || presentationMode === "hybrid" || currentZoom >= 9) &&
          grid?.features?.map((f, i) => {
            const isHigh = f.properties.risk === "high";
            return (
              <CircleMarker
                key={`flood-${i}`}
                center={[f.geometry.coordinates[1], f.geometry.coordinates[0]]}
                radius={isHigh ? 6.5 : presentationMode === "stations" ? 5 : 3.8}
                eventHandlers={{
                  click: (e) => {
                    if (e.originalEvent) e.originalEvent.stopPropagation();
                  },
                }}
                pathOptions={{
                  className: isHigh ? "flood-high-pulse" : "",
                  color: "#171717",
                  fillColor: FLOOD_COLORS[f.properties.risk] ?? "#29B56A",
                  fillOpacity: presentationMode === "stations" ? 0.92 : 0.8,
                  weight: isHigh ? 2 : 1.4,
                }}
              >
                <Popup autoPan={false}>
                  <GridDotPopup feature={f} />
                </Popup>
              </CircleMarker>
            );
          })}

        {/* Drought Severity Grid Markers */}
        {mode === "drought" &&
          (presentationMode === "stations" || presentationMode === "hybrid" || currentZoom >= 9) &&
          droughtGrid?.features?.map((f, i) => {
            const lvl = f.properties.drought_level;
            const sevRadius =
              lvl === "EXTREME"
                ? 7
                : lvl === "SEVERE"
                ? 6
                : lvl === "MODERATE"
                ? 5
                : 4;
            return (
              <CircleMarker
                key={`drought-${i}`}
                center={[f.geometry.coordinates[1], f.geometry.coordinates[0]]}
                radius={presentationMode === "stations" ? sevRadius + 1 : sevRadius}
                eventHandlers={{
                  click: (e) => {
                    if (e.originalEvent) e.originalEvent.stopPropagation();
                  },
                }}
                pathOptions={{
                  color: "#171717",
                  fillColor: DROUGHT_COLORS[lvl] || f.properties.color || "#FF9B3D",
                  fillOpacity: presentationMode === "stations" ? 0.92 : 0.84,
                  weight: 1.5,
                }}
              >
                <Popup autoPan={false}>
                  <DroughtDotPopup feature={f} />
                </Popup>
              </CircleMarker>
            );
          })}
      </MapContainer>

      {/* Floating Presentation Switcher & Basemap Switcher */}
      <MapToolbar
        mode={mode}
        presentationMode={presentationMode}
        onChangePresentationMode={setPresentationMode}
        basemapStyle={basemapStyle}
        onChangeBasemapStyle={setBasemapStyle}
      />

      {/* Floating Open Dashboard Button (Desktop/Tablet when Sidebar Collapsed) */}
      {showOpenDashboardBtn && (
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden md:flex neo-btn absolute top-3 left-3 z-[1000] items-center gap-2 bg-[#F5E642] text-[#171717] px-3 py-2 text-xs min-h-[42px]"
        >
          <PanelLeftOpen className="w-4 h-4" />
          <span>Open Dashboard</span>
        </button>
      )}

      {/* Floating Live GPS Drive HUD (Google-Maps Navigation Strip) */}
      {gpsTracking && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-2 bg-[#171717] text-white border-2 border-[#171717] rounded-[10px] px-2.5 py-1.5 shadow-[4px_4px_0px_#3155F5] max-w-[92vw] ${
            mode === "route" ? "top-16 md:top-3" : "top-28 md:top-16"
          }`}
        >
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-[6px] bg-[#3155F5] border border-white/20 font-mono text-xs font-bold shrink-0">
            <Navigation className="w-3.5 h-3.5" />
            <span>{gpsPos ? `${gpsPos.speedKmh ?? 0} km/h` : "FIXING GPS..."}</span>
          </div>

          {gpsTelemetry?.nextHazard && (
            <div
              className={`hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-[6px] font-mono text-[11px] font-bold truncate ${
                gpsTelemetry.alertSeverity === "CRITICAL"
                  ? "bg-[#ED514A] text-white"
                  : gpsTelemetry.alertSeverity === "WARNING"
                  ? "bg-[#F5E642] text-[#171717]"
                  : "bg-[#9BE8B2] text-[#171717]"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[190px]">
                {gpsTelemetry.nextHazard.hotspot.name} ({gpsTelemetry.nextHazard.distanceKm} km)
              </span>
            </div>
          )}

          {!gpsFollow && gpsPos && (
            <button
              type="button"
              onClick={onToggleGpsFollow}
              className="px-2 py-1 rounded-[6px] bg-[#F5E642] text-[#171717] font-display text-[11px] font-bold shrink-0"
            >
              Re-center
            </button>
          )}

          <button
            type="button"
            onClick={onStopGps}
            aria-label="Stop GPS tracking"
            title="Stop Live GPS Tracking"
            className="p-1.5 rounded-[6px] bg-[#ED514A] text-white hover:opacity-90 shrink-0"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>
      )}

      {/* Adaptive Collapsible Map Legend */}
      <MapLegend mode={mode} />
    </div>
  );
}
