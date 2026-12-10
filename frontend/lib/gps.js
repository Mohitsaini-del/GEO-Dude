// Live GPS Geolocation, Corridor Matching & Hazard Proximity Utilities

export function haversineKm(lat1, lon1, lat2, lon2) {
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
  return R * c;
}

export function computeBearingDeg(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLon = toRad(lon2 - lon1);
  const y = Math.sin(dLon) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/**
 * Finds the nearest chronic landslide hotspot relative to current GPS coordinates.
 */
export function getNearestLandslideAlert(gpsPos, hotspots = []) {
  if (!gpsPos || !hotspots || hotspots.length === 0) return null;

  let nearest = null;
  let minKm = Infinity;

  for (const hp of hotspots) {
    const d = haversineKm(gpsPos.lat, gpsPos.lon, hp.lat, hp.lon);
    if (d < minKm) {
      minKm = d;
      nearest = hp;
    }
  }

  if (!nearest) return null;

  const distRounded = Math.round(minKm * 10) / 10;
  const severity =
    distRounded <= 2.0 ? "CRITICAL" : distRounded <= 10.0 ? "WARNING" : "CLEAR";

  return {
    hotspot: nearest,
    distanceKm: distRounded,
    severity,
  };
}

/**
 * Matches live GPS coordinates onto the selected route polyline,
 * computes corridor progress, remaining ETA, and upcoming landslide hazards.
 */
export function analyzeGpsOnRoute(gpsPos, route, allHotspots = []) {
  if (!gpsPos) return null;

  const nearestOverall = getNearestLandslideAlert(gpsPos, allHotspots);

  if (!route || !route.geometry?.coordinates?.length) {
    return {
      hasRoute: false,
      isOnCorridor: false,
      offRouteKm: null,
      traveledKm: 0,
      remainingKm: null,
      progressPct: 0,
      etaRemainingHrs: null,
      nextHazard: nearestOverall,
      alertSeverity: nearestOverall?.severity || "CLEAR",
    };
  }

  const coords = route.geometry.coordinates; // [lon, lat]
  // Sample every step if massive polyline to keep frame checks < 1ms
  const step = coords.length > 800 ? Math.ceil(coords.length / 400) : 1;

  let minRouteDistKm = Infinity;
  let closestIdx = 0;

  for (let i = 0; i < coords.length; i += step) {
    const [rLon, rLat] = coords[i];
    const d = haversineKm(gpsPos.lat, gpsPos.lon, rLat, rLon);
    if (d < minRouteDistKm) {
      minRouteDistKm = d;
      closestIdx = i;
    }
  }

  // Refine around closestIdx if step > 1
  if (step > 1) {
    const start = Math.max(0, closestIdx - step);
    const end = Math.min(coords.length - 1, closestIdx + step);
    for (let i = start; i <= end; i++) {
      const [rLon, rLat] = coords[i];
      const d = haversineKm(gpsPos.lat, gpsPos.lon, rLat, rLon);
      if (d < minRouteDistKm) {
        minRouteDistKm = d;
        closestIdx = i;
      }
    }
  }

  // Approximate distance traveled along route up to closestIdx
  let traveledKm = 0;
  for (let i = 1; i <= closestIdx; i++) {
    const [lonA, latA] = coords[i - 1];
    const [lonB, latB] = coords[i];
    traveledKm += haversineKm(latA, lonA, latB, lonB);
  }

  const totalRouteKm = route.distance_km || Math.max(traveledKm, 1);
  const clampedTraveled = Math.min(totalRouteKm, Math.round(traveledKm * 10) / 10);
  const remainingKm = Math.max(0, Math.round((totalRouteKm - clampedTraveled) * 10) / 10);
  const progressPct = Math.min(100, Math.max(0, Math.round((clampedTraveled / totalRouteKm) * 100)));
  const offRouteKm = Math.round(minRouteDistKm * 10) / 10;
  const isOnCorridor = offRouteKm <= 2.5;

  // Compute remaining ETA using live speed when moving >= 10 km/h, else route avg speed
  const baselineSpeedKmh =
    route.duration_hrs > 0 ? totalRouteKm / route.duration_hrs : 38;
  const effectiveSpeedKmh =
    gpsPos.speedKmh && gpsPos.speedKmh >= 10 ? gpsPos.speedKmh : baselineSpeedKmh;
  const etaRemainingHrs = Math.round((remainingKm / Math.max(10, effectiveSpeedKmh)) * 10) / 10;

  // Find next upcoming hazard along corridor (or fallback to nearest overall hotspot)
  let nextHazard = null;
  if (route.hazard_details && route.hazard_details.length > 0) {
    const sorted = [...route.hazard_details].sort(
      (a, b) => (a.km_mark || 0) - (b.km_mark || 0)
    );
    const ahead = sorted.find((hz) => (hz.km_mark || 0) >= clampedTraveled - 0.5);
    if (ahead) {
      const directDist = Math.round(
        haversineKm(gpsPos.lat, gpsPos.lon, ahead.lat, ahead.lon) * 10
      ) / 10;
      const corridorGap = Math.max(
        0,
        Math.round(((ahead.km_mark || 0) - clampedTraveled) * 10) / 10
      );
      const effectiveDist = isOnCorridor ? corridorGap : directDist;
      nextHazard = {
        hotspot: ahead,
        distanceKm: effectiveDist,
        kmMark: Math.round(ahead.km_mark || 0),
        severity:
          effectiveDist <= 2.0 ? "CRITICAL" : effectiveDist <= 10.0 ? "WARNING" : "CLEAR",
      };
    }
  }

  if (!nextHazard) {
    nextHazard = nearestOverall;
  }

  return {
    hasRoute: true,
    isOnCorridor,
    offRouteKm,
    traveledKm: clampedTraveled,
    remainingKm,
    progressPct,
    etaRemainingHrs,
    nextHazard,
    alertSeverity: nextHazard?.severity || "CLEAR",
  };
}
