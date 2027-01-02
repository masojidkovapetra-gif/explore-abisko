import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ArrowUpRight,
  Backpack,
  BedDouble,
  Camera,
  Coffee,
  Download,
  Droplets,
  ExternalLink,
  Fuel,
  Home,
  Info,
  Landmark,
  Layers,
  Loader2,
  LocateFixed,
  Maximize2,
  Minus,
  Mountain,
  Navigation,
  Plane,
  Plus,
  Route,
  Search,
  ShoppingBasket,
  Snowflake,
  Sparkles,
  Tent,
  TrainFront,
  Utensils,
  Waves,
  X,
} from "lucide-react";
import type { MapLayerId, MapPin, MapPinIcon, SeasonId } from "@/lib/types";
import {
  EXPLORE_MAP_PINS,
  TRAIL_ROUTES,
  downloadTrailGpx,
  getTrailRouteByHikeId,
} from "@/data/mapPins";
import {
  getMapPinDetail,
  type MapDetailBadge,
  type MapPinInAppLink,
} from "@/data/mapPinDetails";
import { HIKES } from "@/data/hikes";

interface ExploreValleyMapProps {
  selectedPinId?: string;
  onSelectPin?: (pinId: string) => void;
  onOpenInApp?: (link: MapPinInAppLink) => void;
  defaultLayer?: MapLayerId;
  fullBleed?: boolean;
  activeSeason?: SeasonId;
}

type BaseMapStyle = "street" | "topo" | "satellite";

interface UserLocation {
  lat: number;
  lng: number;
  accuracy: number;
}

const ABISKO_CENTER: [number, number] = [68.352, 18.798];

const HIKE_PINS = EXPLORE_MAP_PINS.filter((p) => p.layer === "trails");

const LAYERS: {
  id: MapLayerId;
  label: string;
  Icon?: typeof Mountain;
}[] = [
  { id: "all", label: "All" },
  { id: "trails", label: "Hikes", Icon: Mountain },
  { id: "sights", label: "Spots", Icon: Camera },
  { id: "aurora", label: "Aurora", Icon: Sparkles },
  { id: "stay", label: "Stay", Icon: BedDouble },
  { id: "eat", label: "Eat", Icon: Utensils },
  { id: "transport", label: "Travel", Icon: TrainFront },
];

const TILE_CONFIG: Record<
  BaseMapStyle,
  {
    url: string;
    attribution: string;
    maxZoom: number;
    label: string;
    desc: string;
    subdomains?: string;
  }
> = {
  street: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    attribution: "© Esri · OpenStreetMap",
    maxZoom: 18,
    label: "Clean Map",
    desc: "Roads, lakes, terrain & peaks",
  },
  topo: {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap · OpenTopoMap",
    maxZoom: 17,
    label: "Mountain Topo",
    desc: "Detailed contours & trails",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "© Esri",
    maxZoom: 18,
    label: "Satellite",
    desc: "Real aerial photography",
  },
};

function resolvePinIconType(pin: MapPin): MapPinIcon {
  if (pin.icon) return pin.icon;
  switch (pin.layer) {
    case "trails":
      return "trail";
    case "sights":
      return "viewpoint";
    case "stay":
      return "bed";
    case "eat":
      return "food";
    case "transport":
      return "train";
    case "aurora":
      return "aurora";
  }
}

function pinHex(pin: MapPin, isSelected: boolean): string {
  if (isSelected) return "#1C1B18";
  if (pin.hikeId) {
    const route = getTrailRouteByHikeId(pin.hikeId);
    if (route) return route.color;
  }
  switch (resolvePinIconType(pin)) {
    case "trail":
      return "#26537C";
    case "mountain":
      return "#2F5D46";
    case "waterfall":
    case "lake":
      return "#1E6B7B";
    case "viewpoint":
      return "#4E5D6C";
    case "landmark":
      return "#5B4B8A";
    case "info":
      return "#2563EB";
    case "ski":
      return "#1D6FA5";
    case "camp":
      return "#3A5A40";
    case "cabin":
      return "#7C4D2B";
    case "gear":
      return "#9A5B25";
    case "bed":
      return "#334155";
    case "food":
    case "coffee":
    case "grocery":
      return "#A45134";
    case "train":
    case "fuel":
    case "heli":
      return "#9B342E";
    case "aurora":
      return "#15806B";
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function shortPinTitle(label: string): string {
  return label
    .replace(/^Train:\s*/i, "")
    .split("—")[0]
    .split("(")[0]
    .trim();
}

function iconSvgPaths(iconType: MapPinIcon): string {
  switch (iconType) {
    case "trail":
      return `<circle cx="6" cy="19" r="2.5"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="2.5"/>`;
    case "mountain":
      return `<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>`;
    case "waterfall":
      return `<path d="M8 4v7c0 2-1.5 3-1.5 4.5M12 3v9c0 2 .5 3 .5 4.5M16 4v7c0 2 1.5 3 1.5 4.5"/><path d="M4 20c2-1.2 4-1.2 6 0s4 1.2 6 0 4-1.2 4 0"/>`;
    case "lake":
      return `<path d="M2 8c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 14c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 19.5c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>`;
    case "viewpoint":
      return `<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>`;
    case "landmark":
      return `<line x1="3" x2="21" y1="21" y2="21"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 3 20 8 4 8"/>`;
    case "info":
      return `<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><circle cx="12" cy="8" r="0.8" fill="#ffffff" stroke="none"/>`;
    case "ski":
      return `<line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/>`;
    case "camp":
      return `<path d="M3.5 20 14 4"/><path d="M20.5 20 10 4"/><path d="M15.5 20 12 14.5 8.5 20"/><path d="M2 20h20"/>`;
    case "cabin":
      return `<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10z"/>`;
    case "gear":
      return `<path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M8 14h8"/><path d="M8 18h8"/>`;
    case "bed":
      return `<path d="M3 18v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8"/><path d="M3 14h18"/><path d="M6 8V6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/><path d="M13 8V6a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/>`;
    case "food":
      return `<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>`;
    case "coffee":
      return `<path d="M10 2v2M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>`;
    case "grocery":
      return `<path d="m5 11 4-7M19 11l-4-7M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M9 11l1 9M15 11l-1 9"/>`;
    case "train":
      return `<path d="M8 3.1V7a4 4 0 0 0 8 0V3.1"/><path d="M4 15h16"/><rect x="4" y="3" width="16" height="16" rx="3"/><path d="m8 19-2 3M16 19l2 3"/><circle cx="8.5" cy="11.5" r="0.9" fill="#ffffff" stroke="none"/><circle cx="15.5" cy="11.5" r="0.9" fill="#ffffff" stroke="none"/>`;
    case "fuel":
      return `<path d="M3 21h12"/><path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16"/><path d="M14 10h2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2v-7l-3-3"/><path d="M7 8h4"/>`;
    case "heli":
      return `<path d="M2 6h16"/><path d="M10 6v4"/><path d="M4 13h12a3 3 0 0 1 0 6H9l-4-3v-3z"/><path d="M18 15h4M20 13v4"/>`;
    case "aurora":
      return `<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>`;
  }
}

function createPinIcon(pin: MapPin, isSelected: boolean): L.DivIcon {
  const iconType = resolvePinIconType(pin);
  const bg = pinHex(pin, isSelected);
  const size = isSelected ? 38 : 28;
  const labelHtml = isSelected
    ? `<div style="position:absolute;bottom:${size + 6}px;left:50%;transform:translateX(-50%);background:#1C1B18;color:#FFFFFF;padding:4px 10px;border-radius:9999px;font-size:11px;font-weight:700;line-height:1.2;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,0.28);border:1px solid rgba(255,255,255,0.22);pointer-events:none;letter-spacing:-0.01em;">${escapeHtml(shortPinTitle(pin.label))}</div>`
    : "";

  const svg = `<svg width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 ${isSelected ? 4 : 2}px ${isSelected ? 8 : 4}px rgba(15,23,42,${isSelected ? 0.36 : 0.24}));">
    <circle cx="16" cy="16" r="14" fill="${bg}" stroke="#FFFFFF" stroke-width="${isSelected ? 2.8 : 2.2}"/>
    <g transform="translate(8.4, 8.4) scale(0.63)" stroke="#FFFFFF" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" fill="none">
      ${iconSvgPaths(iconType)}
    </g>
  </svg>`;

  return L.divIcon({
    className: "explore-map-divicon",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="position:relative;width:${size}px;height:${size}px;cursor:pointer;">${labelHtml}${svg}</div>`,
  });
}

function createClusterIcon(count: number): L.DivIcon {
  const size = count >= 10 ? 38 : 34;
  return L.divIcon({
    className: "explore-map-divicon",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:#1C1B18;color:#FFFFFF;font-size:12px;font-weight:700;letter-spacing:-0.02em;border:2.5px solid #FFFFFF;box-shadow:0 4px 12px rgba(15,23,42,0.34);cursor:pointer;">${count}</div>`,
  });
}

function PinGlyph({
  iconType,
  className = "h-3.5 w-3.5",
}: {
  iconType: MapPinIcon;
  className?: string;
}) {
  switch (iconType) {
    case "trail":
      return <Route strokeWidth={2} className={className} />;
    case "mountain":
      return <Mountain strokeWidth={2} className={className} />;
    case "waterfall":
      return <Droplets strokeWidth={2} className={className} />;
    case "lake":
      return <Waves strokeWidth={2} className={className} />;
    case "viewpoint":
      return <Camera strokeWidth={2} className={className} />;
    case "landmark":
      return <Landmark strokeWidth={2} className={className} />;
    case "info":
      return <Info strokeWidth={2} className={className} />;
    case "ski":
      return <Snowflake strokeWidth={2} className={className} />;
    case "camp":
      return <Tent strokeWidth={2} className={className} />;
    case "cabin":
      return <Home strokeWidth={2} className={className} />;
    case "gear":
      return <Backpack strokeWidth={2} className={className} />;
    case "bed":
      return <BedDouble strokeWidth={2} className={className} />;
    case "food":
      return <Utensils strokeWidth={2} className={className} />;
    case "coffee":
      return <Coffee strokeWidth={2} className={className} />;
    case "grocery":
      return <ShoppingBasket strokeWidth={2} className={className} />;
    case "train":
      return <TrainFront strokeWidth={2} className={className} />;
    case "fuel":
      return <Fuel strokeWidth={2} className={className} />;
    case "heli":
      return <Plane strokeWidth={2} className={className} />;
    case "aurora":
      return <Sparkles strokeWidth={2} className={className} />;
  }
}

function computeAllHikesBounds(): L.LatLngBounds {
  const pts: [number, number][] = [];
  TRAIL_ROUTES.forEach((r) => {
    r.points.forEach((pt) => pts.push(pt));
  });
  HIKE_PINS.forEach((p) => pts.push([p.lat, p.lng]));
  return L.latLngBounds(pts);
}

function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistanceAway(km: number): string {
  if (km < 1) return `${Math.max(10, Math.round((km * 1000) / 10) * 10)} m away`;
  if (km < 10) return `${km.toFixed(1)} km away`;
  return `${Math.round(km)} km away`;
}

function createUserLocationIcon(): L.DivIcon {
  return L.divIcon({
    className: "explore-map-divicon",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="position:relative;width:28px;height:28px;">
      <span class="user-loc-pulse" style="position:absolute;top:50%;left:50%;width:24px;height:24px;border-radius:9999px;background:rgba(37,99,235,0.42);"></span>
      <span style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:15px;height:15px;border-radius:9999px;background:#2563EB;border:3px solid #FFFFFF;box-shadow:0 2px 8px rgba(37,99,235,0.55);"></span>
    </div>`,
  });
}

export function ExploreValleyMap({
  selectedPinId: controlledPinId,
  onSelectPin,
  onOpenInApp,
  defaultLayer = "all",
  fullBleed = false,
  activeSeason = "winter",
}: ExploreValleyMapProps) {
  const [activeLayer, setActiveLayer] = useState<MapLayerId>(defaultLayer);
  const [baseStyle, setBaseStyle] = useState<BaseMapStyle>("street");
  const [mapZoom, setMapZoom] = useState<number>(12);
  const [internalPinId, setInternalPinId] = useState<string>("map-kungsleden");
  const [focusNonce, setFocusNonce] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHikesSheet, setShowHikesSheet] = useState(false);
  const [showStylePicker, setShowStylePicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showPinCard, setShowPinCard] = useState<boolean>(() =>
    Boolean(controlledPinId && controlledPinId !== "map-kungsleden")
  );
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);
  const selectedStage = useMemo(
    () => (selectedStageId ? HIKES.find((h) => h.id === selectedStageId) ?? null : null),
    [selectedStageId]
  );
  const selectedStageRoute = useMemo(
    () => (selectedStageId ? getTrailRouteByHikeId(selectedStageId) ?? null : null),
    [selectedStageId]
  );
  const [userPos, setUserPos] = useState<UserLocation | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationNotice, setLocationNotice] = useState<{
    text: string;
    isError?: boolean;
    farFromAbisko?: boolean;
  } | null>(null);

  const mapSectionRef = useRef<HTMLElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const trailsLayerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const activePinId = controlledPinId ?? internalPinId;

  const visiblePins = useMemo(
    () =>
      activeLayer === "all"
        ? EXPLORE_MAP_PINS
        : EXPLORE_MAP_PINS.filter((p) => p.layer === activeLayer),
    [activeLayer]
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return EXPLORE_MAP_PINS.filter((p) => {
      const hay = `${p.label} ${p.subtitle} ${p.hub} ${p.layer}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 7);
  }, [searchQuery]);

  const selectedPin = useMemo(
    () =>
      EXPLORE_MAP_PINS.find((p) => p.id === activePinId) ?? visiblePins[0],
    [activePinId, visiblePins]
  );

  const selectedDetail = useMemo(
    () => (selectedPin ? getMapPinDetail(selectedPin, activeSeason) : null),
    [selectedPin, activeSeason]
  );

  const distanceToSelectedPin = useMemo(() => {
    if (!userPos || !selectedPin) return null;
    const km = haversineKm(
      userPos.lat,
      userPos.lng,
      selectedPin.lat,
      selectedPin.lng
    );
    return formatDistanceAway(km);
  }, [userPos, selectedPin]);

  const fitAllHikes = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    map.fitBounds(computeAllHikesBounds(), {
      padding: [34, 34],
      maxZoom: 12,
      animate: true,
      duration: 0.6,
    });
  }, []);

  const handleLocateMe = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setLocationNotice({
        text: "GPS is not available on this device.",
        isError: true,
      });
      return;
    }

    // If we already have a live fix, smoothly re-center on user
    if (userPos && watchIdRef.current !== null) {
      const distKm = haversineKm(
        userPos.lat,
        userPos.lng,
        ABISKO_CENTER[0],
        ABISKO_CENTER[1]
      );
      mapRef.current?.flyTo([userPos.lat, userPos.lng], distKm > 30 ? 13 : 15, {
        duration: 0.65,
      });
      if (distKm > 30) {
        setLocationNotice({
          text: `You · ${Math.round(distKm)} km from Abisko`,
          farFromAbisko: true,
        });
      }
      return;
    }

    setIsLocating(true);
    setLocationNotice(null);

    const handlePosition = (pos: GeolocationPosition, shouldFly: boolean) => {
      const next: UserLocation = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
      setUserPos(next);
      setIsLocating(false);

      const distKm = haversineKm(
        next.lat,
        next.lng,
        ABISKO_CENTER[0],
        ABISKO_CENTER[1]
      );

      if (shouldFly) {
        setShowPinCard(false);
        setShowHikesSheet(false);
        mapRef.current?.flyTo([next.lat, next.lng], distKm > 30 ? 13 : 15, {
          duration: 0.75,
        });
        if (distKm > 30) {
          setLocationNotice({
            text: `You · ${Math.round(distKm)} km from Abisko`,
            farFromAbisko: true,
          });
        } else {
          setLocationNotice({
            text: `Live GPS · ±${Math.round(next.accuracy)} m`,
          });
        }
      }
    };

    const handleError = (err: GeolocationPositionError) => {
      setIsLocating(false);
      if (err.code === err.PERMISSION_DENIED) {
        setLocationNotice({
          text: "Location permission blocked — allow GPS in browser settings.",
          isError: true,
        });
      } else if (err.code === err.TIMEOUT) {
        setLocationNotice({
          text: "GPS timed out — step outside or tap Locate again.",
          isError: true,
        });
      } else {
        setLocationNotice({
          text: "Could not detect your position right now.",
          isError: true,
        });
      }
    };

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handlePosition(pos, true);
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
        }
        watchIdRef.current = navigator.geolocation.watchPosition(
          (livePos) => handlePosition(livePos, false),
          () => {
            // Keep last good fix if a background watch tick fails
          },
          { enableHighAccuracy: true, maximumAge: 10_000, timeout: 15_000 }
        );
      },
      handleError,
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 15_000 }
    );
  }, [userPos]);

  const handleBackToAbisko = useCallback(() => {
    setLocationNotice(null);
    mapRef.current?.flyTo(ABISKO_CENTER, 12, { duration: 0.7 });
  }, []);

  const handlePick = useCallback(
    (
      id: string,
      options?: { ensureTrailsVisible?: boolean; scrollToMap?: boolean }
    ) => {
      if (options?.ensureTrailsVisible) {
        setActiveLayer((prev) =>
          prev === "all" || prev === "trails" ? prev : "trails"
        );
      }
      setSelectedStageId(null);
      setInternalPinId(id);
      setShowHikesSheet(false);
      setShowPinCard(true);
      setFocusNonce((n) => n + 1);
      onSelectPin?.(id);
      if (options?.scrollToMap && !isFullscreen) {
        mapSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    },
    [onSelectPin, isFullscreen]
  );

  const handleSelectLayer = (layer: MapLayerId) => {
    setActiveLayer(layer);
    setSelectedStageId(null);
    setShowPinCard(false);
    setShowHikesSheet(false);
    if (layer === "trails") {
      fitAllHikes();
    } else if (layer !== "all") {
      const layerPins = EXPLORE_MAP_PINS.filter((p) => p.layer === layer);
      if (layerPins.length > 1 && mapRef.current) {
        mapRef.current.fitBounds(
          L.latLngBounds(layerPins.map((p) => [p.lat, p.lng])),
          { padding: [46, 46], maxZoom: 14, animate: true, duration: 0.55 }
        );
      }
    }
  };

  // Initialize Leaflet map once
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: ABISKO_CENTER,
      zoom: 12,
      minZoom: 3,
      maxZoom: 19,
      zoomControl: false,
      attributionControl: true,
    });

    map.on("click", () => {
      setSelectedStageId(null);
      setShowPinCard(false);
      setShowHikesSheet(false);
      setShowStylePicker(false);
    });

    map.on("zoomend", () => {
      setMapZoom(map.getZoom());
    });

    const trailsGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);
    const userGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    trailsLayerRef.current = trailsGroup;
    markersLayerRef.current = markersGroup;
    userLayerRef.current = userGroup;

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            map.invalidateSize({ animate: false });
          })
        : null;
    resizeObserver?.observe(el);

    return () => {
      resizeObserver?.disconnect();
      if (watchIdRef.current !== null && "geolocation" in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      trailsLayerRef.current = null;
      userLayerRef.current = null;
    };
  }, []);

  // Render live blue GPS dot & accuracy circle when user position updates
  useEffect(() => {
    const userGroup = userLayerRef.current;
    if (!userGroup) return;
    userGroup.clearLayers();
    if (!userPos) return;

    const clampedAccuracy = Math.min(Math.max(userPos.accuracy, 12), 1500);
    L.circle([userPos.lat, userPos.lng], {
      radius: clampedAccuracy,
      color: "#2563EB",
      weight: 1.2,
      opacity: 0.35,
      fillColor: "#3B82F6",
      fillOpacity: 0.14,
      interactive: false,
    }).addTo(userGroup);

    L.marker([userPos.lat, userPos.lng], {
      icon: createUserLocationIcon(),
      zIndexOffset: 1200,
      interactive: false,
    }).addTo(userGroup);
  }, [userPos]);

  // Swap base tile layer (Clean Map / Mountain Topo / Satellite)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const cfg = TILE_CONFIG[baseStyle];
    const nextLayer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
      subdomains: cfg.subdomains ?? "abc",
    });
    nextLayer.addTo(map);
    tileLayerRef.current = nextLayer;
  }, [baseStyle]);

  // Update clustered markers & easy-to-tap trail tracks
  useEffect(() => {
    const markersGroup = markersLayerRef.current;
    const map = mapRef.current;
    if (!markersGroup || !map) return;

    markersGroup.clearLayers();

    const activeSelectedId = showPinCard ? selectedPin?.id : undefined;
    const shouldCluster = mapZoom <= 15;
    const clusterRadiusPx =
      mapZoom <= 11 ? 42 : mapZoom <= 12 ? 36 : mapZoom === 13 ? 30 : 24;

    const addSinglePin = (pin: MapPin) => {
      const isSelected = activeSelectedId === pin.id;
      const marker = L.marker([pin.lat, pin.lng], {
        icon: createPinIcon(pin, isSelected),
        zIndexOffset: isSelected
          ? 1000
          : pin.layer === "trails"
            ? 140
            : pin.layer === "aurora"
              ? 120
              : 0,
        title: pin.label,
      });

      marker.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        setSelectedStageId(null);
        setInternalPinId(pin.id);
        setShowHikesSheet(false);
        setShowPinCard(true);
        setFocusNonce((n) => n + 1);
        onSelectPin?.(pin.id);
      });

      marker.addTo(markersGroup);
    };

    if (!shouldCluster) {
      visiblePins.forEach(addSinglePin);
    } else {
      const clusters: {
        pins: MapPin[];
        cx: number;
        cy: number;
      }[] = [];

      visiblePins.forEach((pin) => {
        // Always keep the selected pin unclustered and clearly visible
        if (pin.id === activeSelectedId) {
          addSinglePin(pin);
          return;
        }
        const pt = map.project([pin.lat, pin.lng], mapZoom);
        let targetCluster: (typeof clusters)[number] | null = null;
        for (const c of clusters) {
          const dx = pt.x - c.cx;
          const dy = pt.y - c.cy;
          if (dx * dx + dy * dy <= clusterRadiusPx * clusterRadiusPx) {
            targetCluster = c;
            break;
          }
        }
        if (targetCluster) {
          const n = targetCluster.pins.length;
          targetCluster.cx = (targetCluster.cx * n + pt.x) / (n + 1);
          targetCluster.cy = (targetCluster.cy * n + pt.y) / (n + 1);
          targetCluster.pins.push(pin);
        } else {
          clusters.push({ pins: [pin], cx: pt.x, cy: pt.y });
        }
      });

      clusters.forEach((cluster) => {
        if (cluster.pins.length === 1) {
          addSinglePin(cluster.pins[0]);
          return;
        }

        const avgLat =
          cluster.pins.reduce((sum, p) => sum + p.lat, 0) / cluster.pins.length;
        const avgLng =
          cluster.pins.reduce((sum, p) => sum + p.lng, 0) / cluster.pins.length;

        const clusterMarker = L.marker([avgLat, avgLng], {
          icon: createClusterIcon(cluster.pins.length),
          zIndexOffset: 240,
          title: `${cluster.pins.length} places — tap to zoom in`,
        });

        clusterMarker.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          setSelectedStageId(null);
          setShowPinCard(false);
          setShowHikesSheet(false);
          const bounds = L.latLngBounds(
            cluster.pins.map((p) => [p.lat, p.lng] as [number, number])
          );
          const nextZoom = Math.min(17, Math.max(map.getZoom() + 2, 14));
          if (
            bounds.getNorthEast().distanceTo(bounds.getSouthWest()) < 120
          ) {
            map.setView([avgLat, avgLng], Math.min(17, map.getZoom() + 2), {
              animate: true,
              duration: 0.45,
            });
          } else {
            map.fitBounds(bounds, {
              padding: [64, 64],
              maxZoom: nextZoom,
              animate: true,
              duration: 0.5,
            });
          }
        });

        clusterMarker.addTo(markersGroup);
      });
    }

    const trailsGroup = trailsLayerRef.current;
    if (trailsGroup) {
      trailsGroup.clearLayers();
      const showTrails = activeLayer === "all" || activeLayer === "trails";
      if (showTrails) {
        const activeHikeId =
          selectedStageId ?? (showPinCard ? selectedPin?.hikeId : undefined);
        const highlightedLayers: L.Polyline[] = [];

        TRAIL_ROUTES.forEach((route) => {
          const isHighlighted = Boolean(
            activeHikeId && route.hikeId === activeHikeId
          );

          const casing = L.polyline(route.points, {
            color: "#ffffff",
            weight: isHighlighted ? 9 : 5.5,
            opacity: activeHikeId ? (isHighlighted ? 0.96 : 0.45) : 0.85,
            lineCap: "round",
            lineJoin: "round",
            interactive: false,
          });
          casing.addTo(trailsGroup);

          const line = L.polyline(route.points, {
            color: route.color,
            weight: isHighlighted ? 5 : 3.2,
            opacity: activeHikeId ? (isHighlighted ? 1 : 0.45) : 0.92,
            dashArray: route.dashed && !isHighlighted ? "6 6" : undefined,
            lineCap: "round",
            lineJoin: "round",
            interactive: false,
          });
          line.addTo(trailsGroup);

          // Generous 24px invisible tap target so every track is effortless to click on mobile
          const hitTarget = L.polyline(route.points, {
            color: route.color,
            weight: 24,
            opacity: 0.001,
            lineCap: "round",
            lineJoin: "round",
            interactive: true,
          });
          hitTarget.bindTooltip(`${route.name} · ${route.distanceKm} km`, {
            sticky: true,
          });
          hitTarget.on("click", (e) => {
            L.DomEvent.stopPropagation(e);
            if (route.hikeId.startsWith("kungsleden-")) {
              setShowHikesSheet(false);
              setShowPinCard(false);
              setSelectedStageId(route.hikeId);
              return;
            }
            const pin =
              (route.targetPinId
                ? EXPLORE_MAP_PINS.find((p) => p.id === route.targetPinId)
                : undefined) ??
              EXPLORE_MAP_PINS.find((p) => p.hikeId === route.hikeId);
            if (pin) {
              setSelectedStageId(null);
              setInternalPinId(pin.id);
              setShowHikesSheet(false);
              setShowPinCard(true);
              setFocusNonce((n) => n + 1);
              onSelectPin?.(pin.id);
            }
          });
          hitTarget.addTo(trailsGroup);

          if (isHighlighted) {
            highlightedLayers.push(casing, line, hitTarget);
          }
        });

        highlightedLayers.forEach((layer) => layer.bringToFront());

        if (!map.hasLayer(trailsGroup)) {
          trailsGroup.addTo(map);
        }
      } else if (map.hasLayer(trailsGroup)) {
        map.removeLayer(trailsGroup);
      }
    }
  }, [visiblePins, selectedPin, selectedStageId, showPinCard, activeLayer, mapZoom, onSelectPin]);

  // Frame the full trail route (for hikes) or pan smoothly (for non-hike pins)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPin) return;

    // On initial mount with card closed, keep clean valley overview
    if (!showPinCard && focusNonce === 0) return;

    if (selectedPin.hikeId) {
      const route = getTrailRouteByHikeId(selectedPin.hikeId);
      if (route && route.points.length > 1) {
        map.fitBounds(L.latLngBounds(route.points), {
          paddingTopLeft: [36, 48],
          paddingBottomRight: [36, showPinCard ? 195 : 42],
          maxZoom: 14,
          animate: true,
          duration: 0.55,
        });
        return;
      }
    }

    const targetZoom = Math.max(map.getZoom(), 14);
    const point = map.project([selectedPin.lat, selectedPin.lng], targetZoom);
    const offsetPoint = showPinCard ? point.add([0, 72]) : point;
    const targetLatLng = map.unproject(offsetPoint, targetZoom);
    map.setView(targetLatLng, targetZoom, {
      animate: true,
      duration: 0.45,
    });
  }, [selectedPin, focusNonce, showPinCard]);

  // Recalculate tile viewport when toggling fullscreen or layout mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = setTimeout(() => map.invalidateSize(), 80);
    return () => clearTimeout(t);
  }, [isFullscreen, fullBleed]);

  const badgeToneStyle = (tone: MapDetailBadge["tone"]) => {
    switch (tone) {
      case "easy":
        return { bg: "var(--accent-go-soft)", fg: "var(--accent-go)" };
      case "moderate":
        return { bg: "var(--accent-wait-soft)", fg: "var(--accent-wait)" };
      case "hard":
        return { bg: "var(--accent-stop-soft)", fg: "var(--accent-stop)" };
      case "accent":
        return {
          bg: "var(--season-primary-soft)",
          fg: "var(--season-primary)",
        };
      default:
        return {
          bg: "var(--bg-surface-elevated)",
          fg: "var(--text-secondary)",
        };
    }
  };

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();

  const handleSelectSearchResult = (pin: MapPin) => {
    setSearchQuery("");
    setShowStylePicker(false);
    if (activeLayer !== "all" && activeLayer !== pin.layer) {
      setActiveLayer("all");
    }
    handlePick(pin.id);
  };

  return (
    <section
      ref={mapSectionRef}
      aria-label="Interactive Abisko map"
      className={
        isFullscreen
          ? "fixed inset-0 z-[70] flex flex-col bg-[var(--bg-canvas)]"
          : fullBleed
            ? "relative w-full overflow-hidden border-y border-[var(--border-subtle)]"
            : "surface-card overflow-hidden"
      }
    >
      {/* Full-Viewport Interactive Map Canvas */}
      <div
        className={`relative w-full ${
          isFullscreen
            ? "min-h-0 flex-1"
            : fullBleed
              ? "h-[calc(100dvh-56px)] min-h-[540px]"
              : "h-[70dvh] min-h-[500px] sm:h-[620px]"
        }`}
      >
        <div
          ref={mapContainerRef}
          className="h-full w-full"
          style={{ zIndex: 1 }}
        />

        {/* Top Floating Search Bar + Category Filter Pills */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-[430] mx-auto max-w-lg space-y-2 md:max-w-2xl">
          {/* Frosted Search Pill */}
          <div className="pointer-events-auto relative">
            <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)]/95 px-3.5 py-2.5 shadow-lg backdrop-blur-xl">
              <Search
                strokeWidth={2.1}
                className="h-4 w-4 shrink-0 text-[var(--text-secondary)]"
              />
              <input
                type="search"
                id="map-search-input"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowStylePicker(false);
                }}
                placeholder="Search Abisko hikes, spots, stays, train…"
                className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-primary)]"
                >
                  <X strokeWidth={2.2} className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  id="map-open-hikes-sheet"
                  onClick={() => {
                    setShowPinCard(false);
                    setShowStylePicker(false);
                    setShowHikesSheet((v) => !v);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-transform active:scale-95"
                  style={{
                    background: "var(--season-primary)",
                    color: "var(--season-ink)",
                  }}
                >
                  <Route strokeWidth={2} className="h-3 w-3" />
                  <span>{HIKE_PINS.length} Hikes</span>
                </button>
              )}
            </div>

            {/* Instant Search Dropdown */}
            {searchQuery.trim().length > 0 && (
              <div
                className="mt-1.5 max-h-64 overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)]/98 p-1.5 shadow-2xl backdrop-blur-xl"
                onClick={(e) => e.stopPropagation()}
              >
                {searchMatches.length === 0 ? (
                  <p className="px-3 py-3 text-center text-xs text-[var(--text-muted)]">
                    No Abisko spots matching &ldquo;{searchQuery}&rdquo;
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {searchMatches.map((pin) => {
                      const dist = userPos
                        ? formatDistanceAway(
                            haversineKm(userPos.lat, userPos.lng, pin.lat, pin.lng)
                          )
                        : null;
                      return (
                        <button
                          key={pin.id}
                          type="button"
                          onClick={() => handleSelectSearchResult(pin)}
                          className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--bg-surface-elevated)]"
                        >
                          <span
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white shadow-xs"
                            style={{ background: pinHex(pin, false) }}
                          >
                            <PinGlyph
                              iconType={resolvePinIconType(pin)}
                              className="h-3.5 w-3.5"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                              {shortPinTitle(pin.label)}
                            </p>
                            <p className="truncate text-[10.5px] text-[var(--text-secondary)]">
                              {pin.hub}
                              {dist ? ` · ${dist}` : ` · ${pin.walkNote}`}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Clean Horizontal Category Chips */}
          {!searchQuery.trim() && (
            <div className="no-scrollbar pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-0.5 md:flex-wrap md:justify-center md:overflow-visible">
              {LAYERS.map((l) => {
                const active = activeLayer === l.id;
                const LayerIcon = l.Icon;
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => handleSelectLayer(l.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold shadow-sm backdrop-blur-md transition-all active:scale-95"
                    style={{
                      background: active
                        ? "var(--text-primary)"
                        : "var(--bg-surface-solid)",
                      color: active
                        ? "var(--bg-surface-solid)"
                        : "var(--text-primary)",
                      borderColor: active
                        ? "var(--text-primary)"
                        : "var(--border-subtle)",
                    }}
                  >
                    {LayerIcon && (
                      <LayerIcon strokeWidth={2} className="h-3.5 w-3.5" />
                    )}
                    <span>{l.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Floating Live GPS Status / Distance-from-Abisko Pill */}
        {locationNotice && (
          <div className="pointer-events-auto absolute top-[102px] left-2.5 right-14 z-[420] flex justify-start">
            <div
              role="status"
              className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full bg-white/96 px-3 py-1.5 text-[11px] font-semibold text-[#1C1B18] shadow-md ring-1 ring-black/10 backdrop-blur-md"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{
                  background: locationNotice.isError ? "#DC2626" : "#2563EB",
                }}
              />
              <span className="truncate">{locationNotice.text}</span>
              {locationNotice.farFromAbisko && (
                <button
                  type="button"
                  onClick={handleBackToAbisko}
                  className="rounded-full bg-[#1C1B18] px-2.5 py-0.5 text-[10px] font-bold text-white"
                >
                  Back to Abisko
                </button>
              )}
              <button
                type="button"
                aria-label="Dismiss location notice"
                onClick={() => setLocationNotice(null)}
                className="ml-0.5 text-[#57544C] hover:text-[#1C1B18]"
              >
                <X strokeWidth={2.2} className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        {/* Right Floating Action Rail (Apple / Google Maps Ergonomic Controls) */}
        <div className="pointer-events-auto absolute top-[102px] right-2.5 z-[420] flex flex-col items-end gap-2">
          {/* Live GPS Locate Button */}
          <button
            type="button"
            id="map-locate-me"
            onClick={handleLocateMe}
            aria-label="Show my live GPS position"
            title="My location"
            className="flex h-10 w-10 items-center justify-center rounded-full shadow-md ring-1 backdrop-blur-xl transition-transform active:scale-95"
            style={{
              background: userPos ? "#2563EB" : "rgba(255, 255, 255, 0.95)",
              color: userPos ? "#FFFFFF" : "#1C1B18",
              borderColor: userPos
                ? "rgba(37, 99, 235, 0.35)"
                : "rgba(0, 0, 0, 0.08)",
            }}
          >
            {isLocating ? (
              <Loader2 strokeWidth={2.2} className="h-4.5 w-4.5 animate-spin" />
            ) : (
              <LocateFixed strokeWidth={2.1} className="h-4.5 w-4.5" />
            )}
          </button>

          {/* Map Style Popover Trigger */}
          <div className="relative">
            <button
              type="button"
              id="map-style-picker-btn"
              onClick={() => setShowStylePicker((v) => !v)}
              aria-label="Change map style"
              title="Map style"
              className="flex h-10 w-10 items-center justify-center rounded-full shadow-md ring-1 ring-black/8 backdrop-blur-xl transition-transform active:scale-95"
              style={{
                background: showStylePicker
                  ? "#1C1B18"
                  : "rgba(255, 255, 255, 0.95)",
                color: showStylePicker ? "#FFFFFF" : "#1C1B18",
              }}
            >
              <Layers strokeWidth={2} className="h-4.5 w-4.5" />
            </button>

            {showStylePicker && (
              <div
                className="absolute top-0 right-12 w-48 space-y-1 rounded-2xl bg-white/98 p-2 shadow-2xl ring-1 ring-black/10 backdrop-blur-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <p className="px-2 pt-0.5 pb-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#848076]">
                  Map Style
                </p>
                {(["street", "topo", "satellite"] as const).map((styleId) => {
                  const active = baseStyle === styleId;
                  return (
                    <button
                      key={styleId}
                      type="button"
                      onClick={() => {
                        setBaseStyle(styleId);
                        setShowStylePicker(false);
                      }}
                      className="flex w-full flex-col rounded-xl px-2.5 py-2 text-left transition-colors"
                      style={{
                        background: active
                          ? "rgba(28, 27, 24, 0.08)"
                          : "transparent",
                      }}
                    >
                      <span className="text-xs font-bold text-[#1C1B18]">
                        {TILE_CONFIG[styleId].label}
                      </span>
                      <span className="text-[10px] text-[#57544C]">
                        {TILE_CONFIG[styleId].desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sleek Custom + / - Zoom Pill (Replaces Legacy Leaflet Square Buttons) */}
          <div className="flex flex-col overflow-hidden rounded-2xl bg-white/95 shadow-md ring-1 ring-black/8 backdrop-blur-xl">
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in"
              className="flex h-9 w-10 items-center justify-center text-[#1C1B18] transition-colors active:bg-black/8"
            >
              <Plus strokeWidth={2.2} className="h-4 w-4" />
            </button>
            <div className="mx-2 h-px bg-black/10" />
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out"
              className="flex h-9 w-10 items-center justify-center text-[#1C1B18] transition-colors active:bg-black/8"
            >
              <Minus strokeWidth={2.2} className="h-4 w-4" />
            </button>
          </div>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            id="map-fullscreen-toggle"
            aria-label={isFullscreen ? "Close fullscreen map" : "Expand map"}
            onClick={() => setIsFullscreen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#1C1B18] shadow-md ring-1 ring-black/8 backdrop-blur-xl transition-transform active:scale-95"
          >
            {isFullscreen ? (
              <X strokeWidth={2.2} className="h-4.5 w-4.5" />
            ) : (
              <Maximize2 strokeWidth={2} className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Floating Hikes & GPX Overlay Sheet */}
        {showHikesSheet && (
          <div
            role="dialog"
            aria-label="All Abisko hikes and GPX tracks"
            className="pointer-events-auto absolute inset-x-2.5 bottom-2.5 z-[460] mx-auto flex max-h-[60%] max-w-lg flex-col overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] shadow-2xl lg:right-auto lg:bottom-4 lg:left-4 lg:mx-0 lg:max-h-[70%] lg:w-[400px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-center pt-2">
              <span className="h-1 w-9 rounded-full bg-[var(--border-strong)]" />
            </div>
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 pt-1.5 pb-2.5">
              <div className="flex items-center gap-2">
                <Route
                  strokeWidth={2}
                  className="h-4 w-4 text-[var(--season-primary)]"
                />
                <span className="text-sm font-bold text-[var(--text-primary)]">
                  All {HIKE_PINS.length} Trails &amp; GPX
                </span>
              </div>
              <button
                type="button"
                aria-label="Close hikes list"
                onClick={() => setShowHikesSheet(false)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]"
              >
                <X strokeWidth={2.2} className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[var(--border-subtle)] overflow-y-auto px-2.5 py-1">
              {HIKE_PINS.map((pin) => {
                const route = pin.hikeId
                  ? getTrailRouteByHikeId(pin.hikeId)
                  : undefined;
                const color = pinHex(pin, false);

                return (
                  <div
                    key={pin.id}
                    className="flex items-center justify-between gap-2 px-1.5 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handlePick(pin.id, { ensureTrailsVisible: true })
                      }
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white"
                        style={{ background: color }}
                      >
                        <PinGlyph
                          iconType={resolvePinIconType(pin)}
                          className="h-3.5 w-3.5"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[var(--text-primary)]">
                          {shortPinTitle(pin.label)}
                        </p>
                        <p className="mono-num truncate text-[10.5px] text-[var(--text-muted)]">
                          {route ? `${route.distanceKm} km` : pin.walkNote} ·{" "}
                          {pin.hub}
                        </p>
                      </div>
                    </button>

                    {route && (
                      <button
                        type="button"
                        onClick={() => downloadTrailGpx(route)}
                        aria-label={`Download GPX for ${shortPinTitle(pin.label)}`}
                        className="mono-num inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--season-primary)]"
                      >
                        <Download strokeWidth={1.8} className="h-3 w-3" />
                        <span>GPX</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Compact Kungsleden Stage Preview Card (Opens on Trail Line Click) */}
        {selectedStage && (
          <div
            role="dialog"
            aria-label={selectedStage.name}
            className="pointer-events-auto absolute inset-x-2.5 bottom-2.5 z-[455] mx-auto max-w-lg rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3.5 pt-2 pb-3.5 shadow-2xl lg:right-auto lg:bottom-4 lg:left-4 lg:mx-0 lg:w-[450px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex justify-center">
              <span className="h-1 w-9 rounded-full bg-[var(--border-strong)]" />
            </div>

            <div className="flex items-start gap-3">
              <img
                src={selectedStage.image}
                alt={selectedStage.name}
                className="night-media-filter h-16 w-16 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-[14.5px] leading-snug font-bold text-[var(--text-primary)]">
                      {selectedStage.name}
                    </h3>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">
                      Kungsleden · {selectedStage.trailhead}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close stage preview"
                    onClick={() => setSelectedStageId(null)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X strokeWidth={2.2} className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-1.5 flex flex-wrap gap-1">
                  <span className="rounded-full bg-teal-500/12 px-2 py-0.5 text-[10px] font-semibold text-teal-700 dark:text-teal-300">
                    {selectedStage.distanceKm}
                  </span>
                  <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                    {selectedStage.duration}
                  </span>
                  <span className="rounded-full bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                    +{selectedStage.elevationGainM} m
                  </span>
                </div>
              </div>
            </div>

            <p className="mt-2.5 line-clamp-3 text-[12px] leading-relaxed text-[var(--text-secondary)]">
              {selectedStage.summary}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2.5">
              {onOpenInApp && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenInApp({
                      kind: "explore",
                      sub: "hikes",
                      itemId: selectedStage.id,
                      label: selectedStage.name,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11.5px] font-semibold transition-transform active:scale-95"
                  style={{
                    background: "var(--season-primary)",
                    color: "var(--season-ink)",
                  }}
                >
                  <span>Stage details</span>
                  <ArrowUpRight strokeWidth={2} className="h-3.5 w-3.5" />
                </button>
              )}
              {selectedStageRoute && (
                <button
                  type="button"
                  onClick={() => downloadTrailGpx(selectedStageRoute)}
                  className="mono-num inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-[11.5px] font-semibold text-[var(--text-primary)]"
                >
                  <Download
                    strokeWidth={2}
                    className="h-3.5 w-3.5 text-[var(--season-primary)]"
                  />
                  <span>GPX ({selectedStageRoute.distanceKm} km)</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Polished Bottom Info Sheet (Opens on Pin or Trail Click) */}
        {showPinCard && !selectedStage && selectedPin && selectedDetail && (
          <div
            role="dialog"
            aria-label={selectedDetail.title}
            className="pointer-events-auto absolute inset-x-2.5 bottom-2.5 z-[450] mx-auto max-w-lg rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-3.5 pt-2 pb-3.5 shadow-2xl lg:right-auto lg:bottom-4 lg:left-4 lg:mx-0 lg:w-[450px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex justify-center">
              <span className="h-1 w-9 rounded-full bg-[var(--border-strong)]" />
            </div>

            <div className="flex items-start gap-3">
              {selectedDetail.image ? (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                  <img
                    src={selectedDetail.image}
                    alt={selectedDetail.title}
                    className="night-media-filter h-full w-full object-cover"
                  />
                  <span
                    className="absolute right-1 bottom-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-white shadow-sm ring-1 ring-white/85"
                    style={{ background: pinHex(selectedPin, false) }}
                    aria-hidden="true"
                  >
                    <PinGlyph
                      iconType={resolvePinIconType(selectedPin)}
                      className="h-3 w-3"
                    />
                  </span>
                </div>
              ) : (
                <span
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
                  style={{ background: pinHex(selectedPin, false) }}
                  aria-hidden="true"
                >
                  <PinGlyph
                    iconType={resolvePinIconType(selectedPin)}
                    className="h-5 w-5"
                  />
                </span>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-[15px] leading-snug font-bold text-[var(--text-primary)]">
                      {selectedDetail.title}
                    </h3>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">
                      {selectedDetail.hub}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close spot details"
                    onClick={() => setShowPinCard(false)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X strokeWidth={2.2} className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Context-Aware Detail Pills + Live GPS Distance */}
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {distanceToSelectedPin && (
                    <span className="mono-num inline-flex items-center gap-1 rounded-full bg-blue-500/12 px-2 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                      <LocateFixed strokeWidth={2.1} className="h-2.5 w-2.5" />
                      {distanceToSelectedPin}
                    </span>
                  )}
                  {selectedDetail.badges.slice(0, 4).map((b) => {
                    const style = badgeToneStyle(b.tone);
                    return (
                      <span
                        key={b.label}
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{ background: style.bg, color: style.fg }}
                      >
                        {b.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Full Scrollable Description & Seasonal Note */}
            <div className="mt-2.5 max-h-36 space-y-1.5 overflow-y-auto pr-0.5">
              <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
                {selectedDetail.about}
              </p>

              {selectedDetail.note && (
                <p className="text-[11px] leading-snug text-[var(--text-muted)]">
                  {selectedDetail.note}
                </p>
              )}
            </div>

            {/* Clean Action Row */}
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2.5">
              {selectedDetail.inAppLink && onOpenInApp && (
                <button
                  type="button"
                  id="map-open-details-btn"
                  onClick={() => onOpenInApp(selectedDetail.inAppLink!)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11.5px] font-semibold transition-transform active:scale-95"
                  style={{
                    background: "var(--season-primary)",
                    color: "var(--season-ink)",
                  }}
                >
                  <span>{selectedDetail.inAppLink.label}</span>
                  <ArrowUpRight strokeWidth={2} className="h-3.5 w-3.5" />
                </button>
              )}
              {selectedDetail.gpxRoute && (
                <button
                  type="button"
                  onClick={() => downloadTrailGpx(selectedDetail.gpxRoute!)}
                  className="mono-num inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-[11.5px] font-semibold text-[var(--text-primary)]"
                >
                  <Download
                    strokeWidth={2}
                    className="h-3.5 w-3.5 text-[var(--season-primary)]"
                  />
                  <span>GPX ({selectedDetail.gpxRoute.distanceKm} km)</span>
                </button>
              )}
              {selectedDetail.actionUrl && (
                <a
                  href={selectedDetail.actionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    selectedDetail.inAppLink
                      ? "inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-[11.5px] font-semibold text-[var(--text-primary)]"
                      : "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11.5px] font-semibold"
                  }
                  style={
                    selectedDetail.inAppLink
                      ? undefined
                      : {
                          background: "var(--season-primary)",
                          color: "var(--season-ink)",
                        }
                  }
                >
                  <span>{selectedDetail.actionLabel ?? "Website"}</span>
                  <ExternalLink strokeWidth={1.9} className="h-3.5 w-3.5" />
                </a>
              )}
              <a
                href={`https://maps.google.com/?q=${selectedPin.lat},${selectedPin.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-num inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] px-3.5 py-2 text-[11.5px] font-semibold text-[var(--text-primary)]"
              >
                <Navigation
                  strokeWidth={1.85}
                  className="h-3.5 w-3.5 text-[var(--season-primary)]"
                />
                <span>Directions ↗</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
