import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Backpack,
  BedDouble,
  Camera,
  ChevronDown,
  ChevronUp,
  Coffee,
  Download,
  Droplets,
  Fuel,
  Home,
  Info,
  Landmark,
  Maximize2,
  Minimize2,
  Mountain,
  Navigation,
  Plane,
  Route,
  ShoppingBasket,
  Snowflake,
  Sparkles,
  Tent,
  TrainFront,
  Utensils,
  Waves,
  X,
} from "lucide-react";
import type { MapLayerId, MapPin, MapPinIcon } from "@/lib/types";
import {
  EXPLORE_MAP_PINS,
  TRAIL_ROUTES,
  downloadTrailGpx,
  getTrailRouteByHikeId,
} from "@/data/mapPins";

interface ExploreValleyMapProps {
  selectedPinId?: string;
  onSelectPin?: (pinId: string) => void;
  defaultLayer?: MapLayerId;
}

type BaseMapStyle = "topo" | "street" | "satellite";

const HIKE_PINS = EXPLORE_MAP_PINS.filter((p) => p.layer === "trails");

const LAYER_COUNTS: Record<MapLayerId, number> = {
  all: EXPLORE_MAP_PINS.length,
  trails: HIKE_PINS.length,
  sights: EXPLORE_MAP_PINS.filter((p) => p.layer === "sights").length,
  aurora: EXPLORE_MAP_PINS.filter((p) => p.layer === "aurora").length,
  stay: EXPLORE_MAP_PINS.filter((p) => p.layer === "stay").length,
  eat: EXPLORE_MAP_PINS.filter((p) => p.layer === "eat").length,
  transport: EXPLORE_MAP_PINS.filter((p) => p.layer === "transport").length,
};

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

const HUB_VIEWS: {
  id: string;
  label: string;
  center?: [number, number];
  zoom?: number;
  fitAllHikes?: boolean;
}[] = [
  { id: "all-hikes", label: "All", fitAllHikes: true },
  { id: "stf", label: "STF", center: [68.3585, 18.784], zoom: 15 },
  { id: "ostra", label: "Östra", center: [68.3492, 18.8315], zoom: 15 },
  { id: "bjorkliden", label: "Björkliden", center: [68.4048, 18.681], zoom: 14 },
  { id: "riksgransen", label: "Riksgränsen", center: [68.4266, 18.121], zoom: 14 },
];

const TILE_CONFIG: Record<
  BaseMapStyle,
  { url: string; attribution: string; maxZoom: number; label: string }
> = {
  topo: {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap · OpenTopoMap",
    maxZoom: 17,
    label: "Topo",
  },
  street: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap",
    maxZoom: 19,
    label: "Map",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "© Esri",
    maxZoom: 18,
    label: "Sat",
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
  const w = isSelected ? 40 : 30;
  const h = isSelected ? 48 : 36;
  const labelHtml = isSelected
    ? `<div style="position:absolute;bottom:${h + 4}px;left:50%;transform:translateX(-50%);background:#1C1B18;color:#FFFFFF;padding:3px 9px;border-radius:9999px;font-size:11px;font-weight:600;line-height:1.25;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.34);border:1px solid rgba(255,255,255,0.22);pointer-events:none;letter-spacing:-0.01em;">${escapeHtml(shortPinTitle(pin.label))}</div>`
    : "";

  const svg = `<svg width="${w}" height="${h}" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg" style="display:block;filter:drop-shadow(0 ${isSelected ? 4 : 2}px ${isSelected ? 7 : 4}px rgba(18,18,16,${isSelected ? 0.42 : 0.28}));">
    <path d="M18 2C9.716 2 3 8.716 3 17c0 10.2 13.1 23.1 14.35 24.3a.95.95 0 0 0 1.3 0C19.9 40.1 33 27.2 33 17 33 8.716 26.284 2 18 2z" fill="${bg}" stroke="#FFFFFF" stroke-width="${isSelected ? 2.6 : 2.2}" stroke-linejoin="round"/>
    <circle cx="18" cy="17" r="11.2" fill="rgba(255,255,255,0.08)"/>
    <g transform="translate(10.2, 9.2) scale(0.65)" stroke="#FFFFFF" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" fill="none">
      ${iconSvgPaths(iconType)}
    </g>
  </svg>`;

  return L.divIcon({
    className: "explore-map-divicon",
    iconSize: [w, h],
    iconAnchor: [w / 2, h],
    html: `<div style="position:relative;width:${w}px;height:${h}px;cursor:pointer;">${labelHtml}${svg}</div>`,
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

export function ExploreValleyMap({
  selectedPinId: controlledPinId,
  onSelectPin,
  defaultLayer = "all",
}: ExploreValleyMapProps) {
  const [activeLayer, setActiveLayer] = useState<MapLayerId>(defaultLayer);
  const [baseStyle, setBaseStyle] = useState<BaseMapStyle>("topo");
  const [internalPinId, setInternalPinId] = useState<string>("map-kungsleden");
  const [focusNonce, setFocusNonce] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHikesList, setShowHikesList] = useState(false);

  const mapSectionRef = useRef<HTMLElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const trailsLayerRef = useRef<L.LayerGroup | null>(null);

  const activePinId = controlledPinId ?? internalPinId;

  const visiblePins = useMemo(
    () =>
      activeLayer === "all"
        ? EXPLORE_MAP_PINS
        : EXPLORE_MAP_PINS.filter((p) => p.layer === activeLayer),
    [activeLayer]
  );

  const selectedPin = useMemo(
    () =>
      EXPLORE_MAP_PINS.find((p) => p.id === activePinId) ?? visiblePins[0],
    [activePinId, visiblePins]
  );

  const selectedRoute = useMemo(
    () =>
      selectedPin?.hikeId
        ? getTrailRouteByHikeId(selectedPin.hikeId)
        : undefined,
    [selectedPin]
  );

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
      setInternalPinId(id);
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
      center: [68.352, 18.798],
      zoom: 12,
      minZoom: 9,
      maxZoom: 18,
      zoomControl: true,
      attributionControl: true,
    });

    map.zoomControl.setPosition("bottomright");

    const trailsGroup = L.layerGroup().addTo(map);
    const markersGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    trailsLayerRef.current = trailsGroup;
    markersLayerRef.current = markersGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      trailsLayerRef.current = null;
    };
  }, []);

  // Swap base tile layer (Topo / Street / Satellite)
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
      crossOrigin: true,
    });
    nextLayer.addTo(map);
    tileLayerRef.current = nextLayer;
  }, [baseStyle]);

  // Update interactive SVG teardrop pins & double-stroke OSM trail polylines
  useEffect(() => {
    const markersGroup = markersLayerRef.current;
    if (!markersGroup) return;

    markersGroup.clearLayers();

    visiblePins.forEach((pin) => {
      const isSelected = selectedPin?.id === pin.id;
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

      marker.on("click", () => {
        setInternalPinId(pin.id);
        setFocusNonce((n) => n + 1);
        onSelectPin?.(pin.id);
      });

      marker.addTo(markersGroup);
    });

    const trailsGroup = trailsLayerRef.current;
    const map = mapRef.current;
    if (trailsGroup && map) {
      trailsGroup.clearLayers();
      const showTrails = activeLayer === "all" || activeLayer === "trails";
      if (showTrails) {
        const activeHikeId = selectedPin?.hikeId;
        const highlightedLayers: L.Polyline[] = [];

        TRAIL_ROUTES.forEach((route) => {
          const isHighlighted = Boolean(
            activeHikeId && route.hikeId === activeHikeId
          );

          const casing = L.polyline(route.points, {
            color: "#ffffff",
            weight: isHighlighted ? 8.5 : 5,
            opacity: activeHikeId ? (isHighlighted ? 0.94 : 0.62) : 0.82,
            lineCap: "round",
            lineJoin: "round",
            interactive: false,
          });
          casing.addTo(trailsGroup);

          const line = L.polyline(route.points, {
            color: route.color,
            weight: isHighlighted ? 4.5 : 2.8,
            opacity: activeHikeId ? (isHighlighted ? 1 : 0.6) : 0.92,
            dashArray: route.dashed && !isHighlighted ? "6 6" : undefined,
            lineCap: "round",
            lineJoin: "round",
          });
          line.bindTooltip(`${route.name} · ${route.distanceKm} km`, {
            sticky: true,
          });
          line.on("click", () => {
            const pin = EXPLORE_MAP_PINS.find((p) => p.hikeId === route.hikeId);
            if (pin) {
              setInternalPinId(pin.id);
              setFocusNonce((n) => n + 1);
              onSelectPin?.(pin.id);
            }
          });
          line.addTo(trailsGroup);

          if (isHighlighted) {
            highlightedLayers.push(casing, line);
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
  }, [visiblePins, selectedPin, activeLayer, onSelectPin]);

  // Frame the full trail route (for hikes) or pan smoothly (for non-hike pins)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPin) return;

    if (selectedPin.hikeId) {
      const route = getTrailRouteByHikeId(selectedPin.hikeId);
      if (route && route.points.length > 1) {
        map.fitBounds(L.latLngBounds(route.points), {
          padding: [42, 42],
          maxZoom: 14,
          animate: true,
          duration: 0.55,
        });
        return;
      }
    }

    const targetZoom = Math.max(map.getZoom(), 14);
    map.setView([selectedPin.lat, selectedPin.lng], targetZoom, {
      animate: true,
      duration: 0.45,
    });
  }, [selectedPin, focusNonce]);

  // Recalculate tile viewport when toggling fullscreen
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = setTimeout(() => map.invalidateSize(), 80);
    return () => clearTimeout(t);
  }, [isFullscreen]);

  const handleHubJump = (hub: (typeof HUB_VIEWS)[number]) => {
    if (hub.fitAllHikes) {
      fitAllHikes();
      return;
    }
    if (hub.center && hub.zoom) {
      mapRef.current?.flyTo(hub.center, hub.zoom, { duration: 0.65 });
    }
  };

  return (
    <div className="space-y-3">
      <section
        ref={mapSectionRef}
        aria-label="Interactive Abisko map"
        className={
          isFullscreen
            ? "fixed inset-0 z-[70] flex flex-col bg-[var(--bg-canvas)]"
            : "surface-card overflow-hidden"
        }
      >
        {/* Single Compact Category Filter Strip (No Verbose Header Text) */}
        <div
          className={`no-scrollbar flex items-center gap-1.5 overflow-x-auto px-3 py-2.5 ${
            isFullscreen ? "border-b border-[var(--border-subtle)]" : ""
          }`}
        >
          {LAYERS.map((l) => {
            const active = activeLayer === l.id;
            const LayerIcon = l.Icon;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => handleSelectLayer(l.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors"
                style={{
                  background: active
                    ? "var(--season-primary)"
                    : "var(--bg-surface-elevated)",
                  color: active ? "var(--season-ink)" : "var(--text-secondary)",
                }}
              >
                {LayerIcon && (
                  <LayerIcon strokeWidth={1.9} className="h-3.5 w-3.5" />
                )}
                <span>{l.label}</span>
                <span
                  className="mono-num text-[10px]"
                  style={{ opacity: active ? 0.85 : 0.65 }}
                >
                  {LAYER_COUNTS[l.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Large Interactive Leaflet Canvas with Floating Map Overlays */}
        <div
          className={`relative w-full ${
            isFullscreen
              ? "min-h-0 flex-1"
              : "h-[64dvh] min-h-[480px] sm:h-[600px]"
          }`}
        >
          <div
            ref={mapContainerRef}
            className="h-full w-full"
            style={{ zIndex: 1 }}
          />

          {/* Bottom-Left Floating Quick Area Pills */}
          <div className="no-scrollbar pointer-events-auto absolute bottom-6 left-2.5 right-14 z-[400] flex items-center gap-1 overflow-x-auto">
            {HUB_VIEWS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => handleHubJump(h)}
                className="shrink-0 rounded-full bg-white/92 px-2.5 py-1 text-[10.5px] font-semibold text-[#1C1B18] shadow-sm ring-1 ring-black/10 backdrop-blur-md transition-transform active:scale-95"
              >
                {h.label}
              </button>
            ))}
          </div>

          {/* Top-Right Floating Style Switcher + Fullscreen Button */}
          <div className="pointer-events-auto absolute top-2.5 right-2.5 z-[400] flex items-center gap-1.5">
            <div className="inline-flex items-center rounded-full bg-white/92 p-0.5 shadow-sm ring-1 ring-black/10 backdrop-blur-md">
              {(["topo", "street", "satellite"] as const).map((styleId) => {
                const active = baseStyle === styleId;
                return (
                  <button
                    key={styleId}
                    type="button"
                    onClick={() => setBaseStyle(styleId)}
                    className="rounded-full px-2 py-1 text-[10px] font-bold transition-colors"
                    style={{
                      background: active ? "#1C1B18" : "transparent",
                      color: active ? "#FFFFFF" : "#57544C",
                    }}
                  >
                    {TILE_CONFIG[styleId].label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              id="map-fullscreen-toggle"
              aria-label={isFullscreen ? "Close fullscreen map" : "Expand map"}
              onClick={() => setIsFullscreen((v) => !v)}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/92 text-[#1C1B18] shadow-sm ring-1 ring-black/10 backdrop-blur-md"
            >
              {isFullscreen ? (
                <X strokeWidth={2.2} className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 strokeWidth={2} className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Slim Selected-Pin Bar (Icon + Title + Actions Only) */}
        {selectedPin && (
          <div className="flex items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                style={{ background: pinHex(selectedPin, false) }}
                aria-hidden="true"
              >
                <PinGlyph
                  iconType={resolvePinIconType(selectedPin)}
                  className="h-4 w-4"
                />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13px] font-bold text-[var(--text-primary)]">
                    {shortPinTitle(selectedPin.label)}
                  </span>
                  {selectedRoute && (
                    <span className="mono-num shrink-0 rounded-full bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                      {selectedRoute.distanceKm} km
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-[var(--text-muted)]">
                  {selectedPin.hub} · {selectedPin.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {selectedRoute && (
                <button
                  type="button"
                  onClick={() => downloadTrailGpx(selectedRoute)}
                  className="mono-num inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold"
                  style={{
                    background: "var(--season-primary)",
                    color: "var(--season-ink)",
                  }}
                  title={`Download ${selectedRoute.name} GPX`}
                >
                  <Download strokeWidth={1.9} className="h-3 w-3" />
                  <span>GPX</span>
                </button>
              )}
              <a
                href={`https://maps.google.com/?q=${selectedPin.lat},${selectedPin.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-num inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--season-primary)]"
              >
                <Navigation strokeWidth={1.75} className="h-3 w-3" />
                <span>GPS</span>
              </a>
              {isFullscreen && (
                <button
                  type="button"
                  onClick={() => setIsFullscreen(false)}
                  aria-label="Minimize map"
                  className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] p-1.5 text-[var(--text-primary)]"
                >
                  <Minimize2 strokeWidth={1.9} className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Collapsible Compact Directory of All 11 Mapped Hikes */}
      {!isFullscreen && (
        <section
          aria-label="All 11 mapped Abisko hikes"
          className="surface-card overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setShowHikesList((v) => !v)}
            className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
          >
            <div className="flex items-center gap-2">
              <Route
                strokeWidth={1.9}
                className="h-4 w-4 text-[var(--season-primary)]"
              />
              <span className="text-xs font-bold text-[var(--text-primary)]">
                All {HIKE_PINS.length} Hikes &amp; GPX
              </span>
            </div>
            {showHikesList ? (
              <ChevronUp
                strokeWidth={1.8}
                className="h-4 w-4 text-[var(--text-muted)]"
              />
            ) : (
              <ChevronDown
                strokeWidth={1.8}
                className="h-4 w-4 text-[var(--text-muted)]"
              />
            )}
          </button>

          {showHikesList && (
            <div className="grid grid-cols-1 gap-2 border-t border-[var(--border-subtle)] p-3 sm:grid-cols-2">
              {HIKE_PINS.map((pin) => {
                const route = pin.hikeId
                  ? getTrailRouteByHikeId(pin.hikeId)
                  : undefined;
                const isSelected = selectedPin?.id === pin.id;
                const color = pinHex(pin, false);

                return (
                  <div
                    key={pin.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border p-2 transition-colors"
                    style={{
                      background: isSelected
                        ? "var(--season-primary-soft)"
                        : "var(--bg-surface-subtle)",
                      borderColor: isSelected
                        ? "var(--season-primary)"
                        : "var(--border-subtle)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handlePick(pin.id, {
                          ensureTrailsVisible: true,
                          scrollToMap: true,
                        })
                      }
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ background: color }}
                      >
                        <PinGlyph
                          iconType={resolvePinIconType(pin)}
                          className="h-3.5 w-3.5"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {shortPinTitle(pin.label)}
                        </p>
                        <p className="mono-num truncate text-[10px] text-[var(--text-muted)]">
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
                        className="mono-num inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2 py-1 text-[10px] font-semibold text-[var(--text-secondary)] hover:text-[var(--season-primary)]"
                      >
                        <Download strokeWidth={1.8} className="h-3 w-3" />
                        <span>GPX</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
