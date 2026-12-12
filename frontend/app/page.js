"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, useCallback, useRef } from "react";
import { Loader2, AlertCircle, SlidersHorizontal } from "lucide-react";

import Header from "../components/Header";
import SearchBar from "../components/SearchBar";
import LocationDossier from "../components/LocationDossier";
import FloodDashboard from "../components/FloodDashboard";
import DroughtDashboard from "../components/DroughtDashboard";
import RoutePlanner from "../components/RoutePlanner";
import RouteCard from "../components/RouteCard";
import LiveGpsPanel from "../components/LiveGpsPanel";
import BottomNavigation from "../components/BottomNavigation";
import MobileBottomSheet from "../components/MobileBottomSheet";
import {
  ElevationProfileChart,
  RouteWeatherForecast,
  SubScoreGauges,
  RouteHazardsMilestones,
  RouteAdvisoriesCard,
} from "../components/RouteInspector";
import { SectionDivider } from "../components/ui";
import { STATE_ABBR } from "../lib/theme";
import { analyzeGpsOnRoute, computeBearingDeg, haversineKm } from "../lib/gps";

const FloodMap = dynamic(() => import("../components/FloodMap"), { ssr: false });
const API = process.env.NEXT_PUBLIC_API || "";

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export default function Home() {
  const [regions, setRegions] = useState([]);
  const [activeRegion, setActiveRegion] = useState("hp");
  const [grid, setGrid] = useState(null);
  const [extent, setExtent] = useState(null);
  const [boundary, setBoundary] = useState(null);
  const [indiaMap, setIndiaMap] = useState(null);
  const [show, setShow] = useState({
    risk: true,
    extent: false,
    hotspots: true,
    boundary: true,
    indiaPolitical: true,
  });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState(null);

  // Layout UI state
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSheetState, setMobileSheetState] = useState("collapsed"); // "collapsed" | "half" | "full"

  // Search single place state
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);

  // Landslide hotspots
  const [hotspots, setHotspots] = useState([]);

  // Navigation Modes: "flood" | "drought" | "route"
  const [activeTab, setActiveTab] = useState("flood");

  // Route Safety Planner State
  const [routeOrigin, setRouteOrigin] = useState("Chandigarh");
  const [routeDest, setRouteDest] = useState("Manali");
  const [checkingRoute, setCheckingRoute] = useState(false);
  const [routeResult, setRouteResult] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState(1);
  const [activeRouteCategory, setActiveRouteCategory] = useState("Himachal Pradesh");

  // Drought Prediction State
  const [droughtGrid, setDroughtGrid] = useState(null);
  const [loadingDrought, setLoadingDrought] = useState(false);

  // Live GPS Tracking State (Google-Maps-style navigation & hazard proximity)
  const [gpsTracking, setGpsTracking] = useState(false);
  const [gpsFollow, setGpsFollow] = useState(true);
  const [gpsPos, setGpsPos] = useState(null);
  const [gpsTrail, setGpsTrail] = useState([]);
  const [gpsError, setGpsError] = useState("");
  const [voiceAlerts, setVoiceAlerts] = useState(true);
  const [locatingOrigin, setLocatingOrigin] = useState(false);
  const watchIdRef = useRef(null);
  const prevGpsRef = useRef(null);
  const lastSpokenHazardRef = useRef(null);

  // Load available regions, hotspots, political boundaries & default corridor
  useEffect(() => {
    fetch(`${API}/api/regions`)
      .then((r) => r.json())
      .then((data) => setRegions(data))
      .catch(() => setErr("Backend server not reachable on localhost:8000"));

    fetch(`${API}/api/landslide-hotspots`)
      .then((r) => r.json())
      .then((data) => setHotspots(data))
      .catch(() => {});

    fetch(`${API}/api/india-political-map`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setIndiaMap(data);
      })
      .catch(() => {});

    fetch(`${API}/api/route-safety?origin=Chandigarh&destination=Manali`)
      .then((r) => r.json())
      .then((data) => {
        if (data.routes) {
          setRouteResult(data);
          setSelectedRouteId(data.safest_route_id || 1);
        }
      })
      .catch(() => {});
  }, []);

  // Load flood forecast grid when region changes
  const loadRegion = useCallback((region) => {
    setLoading(true);
    setGrid(null);
    setExtent(null);
    setBoundary(null);
    setMeta(null);
    setErr("");
    setSelectedPlace(null);
    setSearchResults([]);

    const forecastFetch = fetch(`${API}/api/forecast-grid?region=${region}`)
      .then((r) => {
        if (!r.ok) throw new Error("Region data not available");
        return r.json();
      })
      .then((data) => {
        setGrid(data);
        setMeta(data.meta);
      });

    const boundaryFetch = fetch(`${API}/api/state-boundary?region=${region}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    const extentFetch =
      region === "assam"
        ? fetch(`${API}/api/flood-extent`)
            .then((r) => r.json())
            .catch(() => null)
        : Promise.resolve(null);

    Promise.all([forecastFetch, boundaryFetch, extentFetch])
      .then(([_, bnd, ext]) => {
        if (bnd) setBoundary(bnd);
        if (ext) setExtent(ext);
        setLoading(false);
      })
      .catch(() => {
        setErr(`Could not load live forecast for ${region}.`);
        setLoading(false);
      });
  }, []);

  // Load drought data when region changes or drought tab selected
  const loadDroughtRegion = useCallback((region) => {
    setLoadingDrought(true);
    setDroughtGrid(null);
    setBoundary(null);
    setErr("");

    const droughtFetch = fetch(`${API}/api/drought-grid?region=${region}`).then((r) => {
      if (!r.ok) throw new Error("Drought data not available");
      return r.json();
    });

    const boundaryFetch = fetch(`${API}/api/state-boundary?region=${region}`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    Promise.all([droughtFetch, boundaryFetch])
      .then(([dData, bnd]) => {
        if (dData) setDroughtGrid(dData);
        if (bnd) setBoundary(bnd);
        setLoadingDrought(false);
      })
      .catch(() => {
        setErr(`Could not load drought data for ${region}.`);
        setLoadingDrought(false);
      });
  }, []);

  useEffect(() => {
    if (activeRegion) {
      if (activeTab === "flood") {
        loadRegion(activeRegion);
      } else if (activeTab === "drought") {
        loadDroughtRegion(activeRegion);
      }
    }
  }, [activeRegion, activeTab, loadRegion, loadDroughtRegion]);

  // Place Search
  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setSearchResults([]);
    setErr("");
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        searchQuery
      )}&countrycodes=in&format=json&limit=5`;
      const res = await fetch(url, { headers: { "Accept-Language": "en" } });
      if (!res.ok) throw new Error("Search service error");
      const data = await res.json();
      setSearchResults(data);
      if (data.length === 0) setErr(`No places found for "${searchQuery}"`);
    } catch {
      setErr("Failed to search place");
    } finally {
      setSearching(false);
    }
  };

  const handleSelectPlace = async (place) => {
    const lat = parseFloat(place.lat);
    const lon = parseFloat(place.lon);
    const name = place.display_name.split(",")[0];
    const fullName = place.display_name;

    let nearestRisk = null;
    let nearestDistanceKm = Infinity;

    if (grid?.features && grid.features.length > 0) {
      for (const feat of grid.features) {
        const [cLon, cLat] = feat.geometry.coordinates;
        const dist = getDistanceKm(lat, lon, cLat, cLon);
        if (dist < nearestDistanceKm) {
          nearestDistanceKm = dist;
          nearestRisk = feat.properties;
        }
      }
    }

    setSelectedPlace({
      name,
      fullName,
      lat,
      lon,
      nearestRisk,
      nearestDistanceKm: Math.round(nearestDistanceKm),
      loading: true,
      id: Date.now(),
    });
    setSearchResults([]);
    setSearchQuery(name);

    try {
      const res = await fetch(
        `${API}/api/location-intelligence?lat=${lat}&lon=${lon}&name=${encodeURIComponent(
          name
        )}&full_name=${encodeURIComponent(fullName)}`
      );
      if (res.ok) {
        const intel = await res.json();
        setSelectedPlace((prev) => ({
          ...prev,
          ...intel,
          name: intel.location?.name || name,
          fullName: intel.location?.full_name || fullName,
          lat: intel.location?.lat || lat,
          lon: intel.location?.lon || lon,
          nearestRisk,
          nearestDistanceKm: Math.round(nearestDistanceKm),
          loading: false,
          id: prev?.id || Date.now(),
        }));
      } else {
        setSelectedPlace((prev) => (prev ? { ...prev, loading: false } : null));
      }
    } catch (e) {
      console.error("Intelligence fetch error:", e);
      setSelectedPlace((prev) => (prev ? { ...prev, loading: false } : null));
    }
  };

  // Route Safety Checker
  const fetchRoute = async (origin, dest) => {
    if (!origin || !dest || !origin.trim() || !dest.trim()) return;

    setCheckingRoute(true);
    setErr("");
    try {
      const res = await fetch(
        `${API}/api/route-safety?origin=${encodeURIComponent(
          origin.trim()
        )}&destination=${encodeURIComponent(dest.trim())}`
      );
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.detail || "Route check failed");
      }
      const data = await res.json();
      setRouteResult(data);
      setSelectedRouteId(data.safest_route_id || 1);
    } catch (error) {
      setErr(error.message);
    } finally {
      setCheckingRoute(false);
    }
  };

  const handleCheckRoute = async (e) => {
    if (e) e.preventDefault();
    fetchRoute(routeOrigin, routeDest);
  };

  const handleSwapRoute = () => {
    const nextOrigin = routeDest;
    const nextDest = routeOrigin;
    setRouteOrigin(nextOrigin);
    setRouteDest(nextDest);
    fetchRoute(nextOrigin, nextDest);
  };

  const handleSelectCorridor = (origin, dest) => {
    setRouteOrigin(origin);
    setRouteDest(dest);
    fetchRoute(origin, dest);
  };

  const counts = { low: 0, moderate: 0, high: 0 };
  grid?.features?.forEach((f) => counts[f.properties.risk]++);
  const totalCells = counts.low + counts.moderate + counts.high || 1;
  const currentRegion = regions.find((r) => r.id === activeRegion);

  const selectedRoute =
    routeResult?.routes?.find((r) => r.route_id === selectedRouteId) ||
    routeResult?.routes?.[0];

  const stopGpsTracking = useCallback(() => {
    if (watchIdRef.current != null && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsTracking(false);
    setGpsError("");
  }, []);

  const startGpsTracking = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsError("Geolocation is not supported in this browser.");
      return;
    }
    setGpsError("");
    setGpsTracking(true);
    setGpsFollow(true);

    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy, speed, heading } = position.coords;
        const now = position.timestamp || Date.now();
        const prev = prevGpsRef.current;

        let computedSpeedKmh = speed != null && speed >= 0 ? Math.round(speed * 3.6) : 0;
        let computedHeading = heading != null && !Number.isNaN(heading) ? heading : prev?.heading ?? 0;

        if (prev) {
          const movedKm = haversineKm(prev.lat, prev.lon, latitude, longitude);
          const dtHrs = Math.max(0.0005, (now - prev.timestamp) / 3600000);
          if (speed == null && movedKm > 0.005) {
            computedSpeedKmh = Math.min(140, Math.round(movedKm / dtHrs));
          }
          if ((heading == null || Number.isNaN(heading)) && movedKm > 0.01) {
            computedHeading = computeBearingDeg(prev.lat, prev.lon, latitude, longitude);
          }
        }

        const nextPos = {
          lat: latitude,
          lon: longitude,
          accuracy: accuracy || 25,
          speedKmh: computedSpeedKmh,
          heading: computedHeading,
          timestamp: now,
        };
        prevGpsRef.current = nextPos;
        setGpsPos(nextPos);
        setGpsError("");

        setGpsTrail((trail) => {
          const last = trail[trail.length - 1];
          if (last && haversineKm(last[0], last[1], latitude, longitude) < 0.015) {
            return trail;
          }
          return [...trail.slice(-199), [latitude, longitude]];
        });
      },
      (error) => {
        if (error.code === 1) {
          setGpsError("Location permission denied. Allow location access in your browser to track live GPS.");
        } else if (error.code === 2) {
          setGpsError("GPS signal unavailable. Check device location services.");
        } else {
          setGpsError("GPS fix timed out. Retrying...");
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 2000,
        timeout: 15000,
      }
    );
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current != null && typeof navigator !== "undefined" && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const useGpsAsOrigin = useCallback(() => {
    if (gpsPos) {
      const coordStr = `${gpsPos.lat.toFixed(5)}, ${gpsPos.lon.toFixed(5)}`;
      setRouteOrigin(coordStr);
      if (routeDest && routeDest.trim()) {
        fetchRoute(coordStr, routeDest);
      }
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErr("Geolocation is not supported in this browser.");
      return;
    }
    setLocatingOrigin(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coordStr = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        setRouteOrigin(coordStr);
        setLocatingOrigin(false);
        if (!gpsTracking) {
          startGpsTracking();
        }
        if (routeDest && routeDest.trim()) {
          fetchRoute(coordStr, routeDest);
        }
      },
      () => {
        setLocatingOrigin(false);
        setErr("Could not acquire device GPS location. Please allow browser location permission.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [gpsPos, gpsTracking, routeDest, startGpsTracking]);

  const gpsTelemetry = gpsTracking ? analyzeGpsOnRoute(gpsPos, selectedRoute, hotspots) : null;

  // Speak voice alert once when approaching within 2 km of a chronic landslide zone
  useEffect(() => {
    if (!gpsTracking || !voiceAlerts || !gpsTelemetry?.nextHazard) return;
    if (gpsTelemetry.alertSeverity !== "CRITICAL") return;
    const hz = gpsTelemetry.nextHazard.hotspot;
    const key = hz.id || hz.name;
    if (lastSpokenHazardRef.current === key) return;
    lastSpokenHazardRef.current = key;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        const msg = new SpeechSynthesisUtterance(
          `Caution. Approaching landslide zone ${hz.name} in ${gpsTelemetry.nextHazard.distanceKm} kilometers.`
        );
        window.speechSynthesis.speak(msg);
      } catch (e) {}
    }
  }, [gpsTracking, voiceAlerts, gpsTelemetry]);

  // Shared dashboard content rendered inside Desktop/Tablet Sidebar AND Mobile Bottom Sheet
  const dashboardContent = (
    <>
      <SearchBar
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearch={handleSearch}
        searching={searching}
        searchResults={searchResults}
        onSelectPlace={handleSelectPlace}
        onClearResults={() => setSearchResults([])}
      />

      {selectedPlace && (
        <LocationDossier place={selectedPlace} onClose={() => setSelectedPlace(null)} />
      )}

      {activeTab === "flood" && (
        <FloodDashboard
          regions={regions}
          activeRegion={activeRegion}
          onSelectRegion={setActiveRegion}
          currentRegion={currentRegion}
          grid={grid}
          counts={counts}
          totalCells={totalCells}
          show={show}
          onChangeShow={setShow}
        />
      )}

      {activeTab === "drought" && (
        <DroughtDashboard
          regions={regions}
          activeRegion={activeRegion}
          onSelectRegion={setActiveRegion}
          currentRegion={currentRegion}
          droughtGrid={droughtGrid}
        />
      )}

      {activeTab === "route" && (
        <div className="space-y-4">
          <LiveGpsPanel
            gpsTracking={gpsTracking}
            onStartGps={startGpsTracking}
            onStopGps={stopGpsTracking}
            gpsFollow={gpsFollow}
            onToggleGpsFollow={() => setGpsFollow((prev) => !prev)}
            voiceAlerts={voiceAlerts}
            onToggleVoiceAlerts={() => setVoiceAlerts((prev) => !prev)}
            gpsPos={gpsPos}
            gpsError={gpsError}
            gpsTelemetry={gpsTelemetry}
            selectedRoute={selectedRoute}
          />

          <RoutePlanner
            activeRouteCategory={activeRouteCategory}
            onChangeRouteCategory={setActiveRouteCategory}
            onSelectCorridor={handleSelectCorridor}
            routeOrigin={routeOrigin}
            onChangeOrigin={setRouteOrigin}
            routeDest={routeDest}
            onChangeDest={setRouteDest}
            onSwapRoute={handleSwapRoute}
            onSubmitRoute={handleCheckRoute}
            checkingRoute={checkingRoute}
            onUseGpsOrigin={useGpsAsOrigin}
            locatingOrigin={locatingOrigin}
          />

          {routeResult && routeResult.routes && routeResult.routes.length > 0 && (
            <div className="space-y-3 pt-1">
              <SectionDivider
                number="04"
                label={`Route Alternatives (${routeResult.routes.length})`}
                accent="bg-[#9BE8B2]"
              />

              <div className="space-y-2.5">
                {routeResult.routes.map((rt) => (
                  <RouteCard
                    key={rt.route_id}
                    route={rt}
                    isSelected={rt.route_id === selectedRouteId}
                    onSelect={setSelectedRouteId}
                  />
                ))}
              </div>

              {selectedRoute && (
                <div className="space-y-3 pt-2">
                  <SectionDivider
                    number="05"
                    label={`Route #${selectedRoute.rank} Deep Dive`}
                    accent="bg-[#F5E642]"
                  />

                  <SubScoreGauges subScores={selectedRoute.sub_scores} />

                  <ElevationProfileChart
                    profile={selectedRoute.elevation_profile}
                    minElevation={selectedRoute.min_elevation_m}
                    maxElevation={selectedRoute.max_elevation_m}
                    totalClimb={selectedRoute.total_climb_m}
                  />

                  <RouteWeatherForecast forecast={selectedRoute.daily_forecast} />

                  <RouteHazardsMilestones hazards={selectedRoute.hazard_details} />

                  <RouteAdvisoriesCard advisories={selectedRoute.advisories} />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {(loading || loadingDrought) && (
        <div className="border-2 border-[#171717] rounded-[10px] bg-[#F5E642] p-2.5 flex items-center gap-2 text-xs font-display font-bold text-[#171717] shadow-[3px_3px_0px_#171717]">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>SYNCHRONIZING LIVE RADAR...</span>
        </div>
      )}

      {err && (
        <div
          role="alert"
          className="border-2 border-[#171717] rounded-[10px] bg-[#ED514A] text-white p-2.5 flex items-start gap-2 text-xs font-semibold shadow-[3px_3px_0px_#171717]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{err}</span>
        </div>
      )}
    </>
  );

  // Mobile sheet header summary
  const mobileSummaryTitle = selectedPlace
    ? selectedPlace.name
    : activeTab === "route"
    ? `${routeOrigin} → ${routeDest}`
    : `${currentRegion?.label || STATE_ABBR[activeRegion] || "India"} • ${
        activeTab === "drought" ? "Drought Watch" : "Flood Risk"
      }`;

  const mobileSummaryBadge = (
    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[4px] border border-[#171717] bg-[#F5E642] text-[#171717] shrink-0">
      {activeTab === "flood"
        ? `${counts.high} HIGH`
        : activeTab === "drought"
        ? droughtGrid?.summary?.overall_drought_level || droughtGrid?.summary?.overall_status || "ET0"
        : selectedRoute
        ? `${selectedRoute.safety_score}/100`
        : "ROUTE"}
    </span>
  );

  return (
    <div className="flex flex-col h-[100dvh] w-screen overflow-hidden bg-[#F5F3EB] text-[#171717]">
      {/* 1. TOP NAVIGATION BAR */}
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        regions={regions}
        activeRegion={activeRegion}
        onSelectRegion={setActiveRegion}
        highAlertCount={counts.high}
        droughtLevel={droughtGrid?.summary?.overall_drought_level || droughtGrid?.summary?.overall_status || null}
        hotspotCount={hotspots.length}
      />

      {/* 2. WORKSPACE BODY: SIDEBAR (Desktop/Tablet) + INTERACTIVE GIS MAP */}
      <div className="flex flex-1 w-full overflow-hidden relative">
        {/* Tablet Backdrop when overlay drawer is open */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="hidden md:block lg:hidden fixed inset-0 top-16 bg-[#171717]/35 z-[1800]"
            aria-hidden="true"
          />
        )}

        {/* Desktop Collapsible Sidebar / Tablet Overlay Drawer */}
        <aside
          aria-label="Environmental hazard controls"
          className={`hidden md:flex flex-col justify-between bg-geo-grid border-r-2 border-[#171717] shrink-0 transition-all duration-200 ease-out overflow-hidden ${
            sidebarOpen
              ? "md:fixed md:top-16 md:bottom-0 md:left-0 md:w-[375px] md:z-[2000] md:shadow-[6px_0px_0px_#171717] lg:static lg:w-[396px] lg:shadow-none"
              : "md:w-0 md:border-r-0 md:opacity-0 md:pointer-events-none"
          }`}
        >
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {dashboardContent}
          </div>

          <footer className="px-4 py-2.5 border-t-2 border-[#171717] bg-[#E9E6DC] flex items-center justify-between text-[10px] font-mono font-bold text-[#171717] shrink-0">
            <span>SOI BOUNDARIES • IMD</span>
            <span className="text-[#3155F5]">
              {meta?.updated_at ? "LIVE FEED" : "READY"}
            </span>
          </footer>
        </aside>

        {/* FULL-BLEED INTERACTIVE GIS MAP */}
        <main className="relative flex-1 h-full w-full min-w-0 overflow-hidden bg-[#E9E6DC]">
          <FloodMap
            grid={grid}
            extent={extent}
            boundary={boundary}
            indiaMap={indiaMap}
            show={show}
            activeRegion={activeRegion}
            activeTab={activeTab}
            center={currentRegion?.center ?? [31.9, 77.1]}
            zoom={currentRegion?.zoom ?? 8}
            searchResult={selectedPlace}
            onClearSearch={() => setSelectedPlace(null)}
            hotspots={hotspots}
            routeResult={routeResult}
            selectedRouteId={selectedRouteId}
            onSelectRouteId={setSelectedRouteId}
            onSelectState={(stateName) => {
              const mapped = regions.find(
                (r) =>
                  r.label.toLowerCase().includes(stateName.toLowerCase()) ||
                  stateName.toLowerCase().includes(r.label.toLowerCase())
              );
              if (mapped) {
                setActiveRegion(mapped.id);
                if (activeTab === "route") {
                  setActiveTab("flood");
                }
              }
            }}
            mode={activeTab === "drought" ? "drought" : activeTab === "route" ? "route" : "flood"}
            droughtGrid={droughtGrid}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            gpsTracking={gpsTracking}
            gpsFollow={gpsFollow}
            gpsPos={gpsPos}
            gpsTrail={gpsTrail}
            gpsTelemetry={gpsTelemetry}
            onStartGps={startGpsTracking}
            onStopGps={stopGpsTracking}
            onToggleGpsFollow={() => setGpsFollow((prev) => !prev)}
            onPauseGpsFollow={() => setGpsFollow(false)}
          />

          {/* Mobile Floating Dashboard Access Button (when mobile sheet is collapsed) */}
          {mobileSheetState === "collapsed" && (
            <button
              type="button"
              onClick={() => setMobileSheetState("half")}
              className="md:hidden neo-btn absolute bottom-36 left-3 z-[1000] bg-[#F5E642] text-[#171717] px-3 py-2 text-xs flex items-center gap-1.5 min-h-[40px]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>
          )}
        </main>
      </div>

      {/* 3. MOBILE DRAGGABLE 3-STATE BOTTOM SHEET (< 768px) */}
      <MobileBottomSheet
        sheetState={mobileSheetState}
        onChangeSheetState={setMobileSheetState}
        summaryTitle={mobileSummaryTitle}
        summaryBadge={mobileSummaryBadge}
      >
        {dashboardContent}
      </MobileBottomSheet>

      {/* 4. MOBILE BOTTOM NAVIGATION BAR (< 768px) */}
      <BottomNavigation
        activeTab={activeTab}
        sheetState={mobileSheetState}
        onSelectMap={() => setMobileSheetState("collapsed")}
        onSelectMode={(tab) => {
          setActiveTab(tab);
          if (mobileSheetState === "collapsed") {
            setMobileSheetState("half");
          }
        }}
      />
    </div>
  );
}
