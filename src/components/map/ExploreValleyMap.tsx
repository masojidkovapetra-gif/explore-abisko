import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Compass,
  Download,
  Layers,
  Maximize2,
  Minimize2,
  Navigation,
  X,
} from "lucide-react";
import type { MapLayerId, MapPin } from "@/lib/types";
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

const LAYERS: { id: MapLayerId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "trails", label: "Hikes & Lakes" },
  { id: "stay", label: "Stay" },
  { id: "eat", label: "Eat" },
  { id: "transport", label: "Train" },
  { id: "aurora", label: "Aurora" },
];

const HUB_VIEWS: {
  id: string;
  label: string;
  center: [number, number];
  zoom: number;
}[] = [
  { id: "valley", label: "Abisko Valley", center: [68.352, 18.804], zoom: 13 },
  {
    id: "stf",
    label: "Turiststation",
    center: [68.3585, 18.7825],
    zoom: 15,
  },
  { id: "ostra", label: "Abisko Östra", center: [68.3492, 18.8315], zoom: 15 },
  { id: "bjorkliden", label: "Björkliden", center: [68.4055, 18.684], zoom: 14 },
];

const TILE_CONFIG: Record<
  BaseMapStyle,
  { url: string; attribution: string; maxZoom: number; label: string }
> = {
  topo: {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap · OpenTopoMap",
    maxZoom: 17,
    label: "Topo Trails",
  },
  street: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
    maxZoom: 19,
    label: "Map",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "© Esri World Imagery",
    maxZoom: 18,
    label: "Satellite",
  },
};

function layerHex(layer: MapPin["layer"], isSelected: boolean): string {
  if (isSelected) return "#0f172a";
  switch (layer) {
    case "trails":
      return "#15803d";
    case "stay":
      return "#1d4ed8";
    case "eat":
      return "#c2410c";
    case "transport":
      return "#b91c1c";
    case "aurora":
      return "#7e22ce";
  }
}

function createPinIcon(pin: MapPin, isSelected: boolean): L.DivIcon {
  const bg = layerHex(pin.layer, isSelected);
  const size = isSelected ? 32 : 24;
  const ring = isSelected
    ? "box-shadow: 0 0 0 4px rgba(255,255,255,0.92), 0 4px 12px rgba(0,0,0,0.42);"
    : "box-shadow: 0 0 0 2px rgba(255,255,255,0.9), 0 2px 6px rgba(0,0,0,0.3);";
  return L.divIcon({
    className: "explore-map-divicon",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#ffffff;display:flex;align-items:center;justify-content:center;font-family:var(--font-mono,monospace);font-size:${isSelected ? 11 : 9.5}px;font-weight:700;${ring}transition:transform 140ms ease;cursor:pointer;">${pin.shortNum}</div>`,
  });
}

export function ExploreValleyMap({
  selectedPinId: controlledPinId,
  onSelectPin,
  defaultLayer = "all",
}: ExploreValleyMapProps) {
  const [activeLayer, setActiveLayer] = useState<MapLayerId>(defaultLayer);
  const [baseStyle, setBaseStyle] = useState<BaseMapStyle>("topo");
  const [internalPinId, setInternalPinId] = useState<string>("map-kungsleden");
  const [isFullscreen, setIsFullscreen] = useState(false);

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

  const handlePick = (id: string) => {
    setInternalPinId(id);
    onSelectPin?.(id);
  };

  // Initialize Leaflet map once
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [68.3515, 18.812],
      zoom: 13,
      minZoom: 10,
      maxZoom: 18,
      zoomControl: true,
      attributionControl: true,
    });

    map.zoomControl.setPosition("bottomright");

    const markersGroup = L.layerGroup().addTo(map);
    const trailsGroup = L.layerGroup().addTo(map);

    mapRef.current = map;
    markersLayerRef.current = markersGroup;
    trailsLayerRef.current = trailsGroup;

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

  // Update interactive pins & trail polylines whenever filter or selection changes
  useEffect(() => {
    const markersGroup = markersLayerRef.current;
    if (!markersGroup) return;

    markersGroup.clearLayers();

    visiblePins.forEach((pin) => {
      const isSelected = selectedPin?.id === pin.id;
      const marker = L.marker([pin.lat, pin.lng], {
        icon: createPinIcon(pin, isSelected),
        zIndexOffset: isSelected ? 1000 : 0,
        title: pin.label,
      });

      marker.on("click", () => {
        setInternalPinId(pin.id);
        onSelectPin?.(pin.id);
      });

      marker.addTo(markersGroup);
    });

    // Draw & highlight real OSM trail routes when viewing trails/all
    const trailsGroup = trailsLayerRef.current;
    const map = mapRef.current;
    if (trailsGroup && map) {
      trailsGroup.clearLayers();
      const showTrails = activeLayer === "all" || activeLayer === "trails";
      if (showTrails) {
        const activeHikeId = selectedPin?.hikeId;
        TRAIL_ROUTES.forEach((route) => {
          const isHighlighted = Boolean(
            activeHikeId && route.hikeId === activeHikeId
          );
          const line = L.polyline(route.points, {
            color: route.color,
            weight: isHighlighted ? 5.5 : 3,
            opacity: activeHikeId ? (isHighlighted ? 0.96 : 0.45) : 0.78,
            dashArray: route.dashed && !isHighlighted ? "6 6" : undefined,
          });
          line.bindTooltip(`${route.name} · ${route.distanceKm} km`, {
            sticky: true,
          });
          line.on("click", () => {
            const pin = EXPLORE_MAP_PINS.find((p) => p.hikeId === route.hikeId);
            if (pin) {
              setInternalPinId(pin.id);
              onSelectPin?.(pin.id);
            }
          });
          line.addTo(trailsGroup);
          if (isHighlighted) {
            line.bringToFront();
          }
        });
        if (!map.hasLayer(trailsGroup)) {
          trailsGroup.addTo(map);
        }
      } else if (map.hasLayer(trailsGroup)) {
        map.removeLayer(trailsGroup);
      }
    }
  }, [visiblePins, selectedPin, activeLayer, onSelectPin]);

  // Pan smoothly to controlled/selected pin when changed
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPin) return;
    const targetZoom = Math.max(map.getZoom(), 13);
    map.panTo([selectedPin.lat, selectedPin.lng], {
      animate: true,
      duration: 0.45,
    });
    if (map.getZoom() < 12) {
      map.setView([selectedPin.lat, selectedPin.lng], targetZoom, {
        animate: true,
      });
    }
  }, [selectedPin]);

  // Recalculate tile viewport when toggling fullscreen
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = setTimeout(() => map.invalidateSize(), 80);
    return () => clearTimeout(t);
  }, [isFullscreen]);

  const handleFlyTo = (center: [number, number], zoom: number) => {
    mapRef.current?.flyTo(center, zoom, { duration: 0.65 });
  };

  return (
    <section
      aria-label="Detailed interactive map of Abisko valley"
      className={
        isFullscreen
          ? "fixed inset-0 z-[70] flex flex-col bg-[var(--bg-canvas)]"
          : "surface-card overflow-hidden"
      }
    >
      {/* Header & Controls */}
      <div
        className={`flex items-center justify-between gap-2 px-4 pt-3.5 pb-2 ${
          isFullscreen ? "border-b border-[var(--border-subtle)]" : ""
        }`}
      >
        <div className="min-w-0">
          <h2 className="text-xs font-semibold uppercase tracking-[0.11em] text-[var(--text-muted)]">
            Detailed Abisko Valley Map
          </h2>
          <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
            {visiblePins.length} pins · Zoom &amp; pan trails, hubs &amp; peaks
          </p>
        </div>

        <button
          type="button"
          id="map-fullscreen-toggle"
          onClick={() => setIsFullscreen((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-primary)]"
        >
          {isFullscreen ? (
            <>
              <Minimize2 strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>Close</span>
            </>
          ) : (
            <>
              <Maximize2 strokeWidth={1.75} className="h-3.5 w-3.5" />
              <span>Full Map</span>
            </>
          )}
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-2">
        {LAYERS.map((l) => {
          const active = activeLayer === l.id;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => setActiveLayer(l.id)}
              className="shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition-colors"
              style={{
                background: active
                  ? "var(--season-primary)"
                  : "var(--bg-surface-elevated)",
                color: active ? "var(--season-ink)" : "var(--text-secondary)",
              }}
            >
              {l.label}
            </button>
          );
        })}
      </div>

      {/* Quick-Jump Hub Chips + Map Style Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-2.5">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
          <Compass
            strokeWidth={1.75}
            className="mr-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
          />
          {HUB_VIEWS.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => handleFlyTo(h.center, h.zoom)}
              className="shrink-0 rounded-lg bg-[var(--bg-surface-subtle)] px-2 py-1 text-[10.5px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              {h.label}
            </button>
          ))}
        </div>

        <div className="inline-flex shrink-0 items-center gap-0.5 rounded-xl bg-[var(--bg-surface-elevated)] p-0.5">
          <Layers
            strokeWidth={1.75}
            className="mx-1.5 h-3 w-3 text-[var(--text-muted)]"
          />
          {(["topo", "street", "satellite"] as const).map((styleId) => {
            const active = baseStyle === styleId;
            return (
              <button
                key={styleId}
                type="button"
                onClick={() => setBaseStyle(styleId)}
                className="rounded-lg px-2 py-1 text-[10.5px] font-semibold transition-colors"
                style={{
                  background: active ? "var(--bg-surface-solid)" : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {TILE_CONFIG[styleId].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Big Interactive Leaflet Canvas */}
      <div
        className={`relative w-full ${
          isFullscreen ? "min-h-0 flex-1" : "h-[460px]"
        }`}
      >
        <div
          ref={mapContainerRef}
          className="h-full w-full"
          style={{ zIndex: 1 }}
        />

        {isFullscreen && (
          <button
            type="button"
            aria-label="Exit fullscreen map"
            onClick={() => setIsFullscreen(false)}
            className="absolute top-3 right-3 z-[400] flex h-9 w-9 items-center justify-center rounded-full bg-black/65 text-white backdrop-blur-md"
          >
            <X strokeWidth={2} className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Selected Pin Readout + Quick Pin Scroller */}
      {selectedPin && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="mono-num inline-flex h-5 shrink-0 items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white"
                  style={{ background: layerHex(selectedPin.layer, false) }}
                >
                  {selectedPin.shortNum}
                </span>
                <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                  {selectedPin.label}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {selectedPin.subtitle}
              </p>
              <p className="mono-num mt-0.5 text-[11px] text-[var(--text-muted)]">
                {selectedPin.hub} · {selectedPin.walkNote}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {selectedPin.hikeId &&
                (() => {
                  const route = getTrailRouteByHikeId(selectedPin.hikeId);
                  if (!route) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => downloadTrailGpx(route)}
                      className="mono-num inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-semibold"
                      style={{
                        background: "var(--season-primary)",
                        color: "var(--season-ink)",
                      }}
                      title={`Download ${route.name} GPX track`}
                    >
                      <Download strokeWidth={1.9} className="h-3 w-3" />
                      <span>GPX</span>
                    </button>
                  );
                })()}
              <a
                href={`https://maps.google.com/?q=${selectedPin.lat},${selectedPin.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mono-num inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)] px-2.5 py-2 text-[11px] font-semibold text-[var(--season-primary)]"
              >
                <Navigation strokeWidth={1.75} className="h-3 w-3" />
                <span>GPS ↗</span>
              </a>
            </div>
          </div>

          {/* Horizontal quick pin chips for effortless jumping */}
          <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto pt-1">
            {visiblePins.map((p) => {
              const active = p.id === selectedPin.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePick(p.id)}
                  className="shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-medium transition-colors"
                  style={{
                    background: active
                      ? "var(--season-primary)"
                      : "var(--bg-surface-solid)",
                    color: active
                      ? "var(--season-ink)"
                      : "var(--text-secondary)",
                    border: active
                      ? "1px solid var(--season-primary)"
                      : "1px solid var(--border-subtle)",
                  }}
                >
                  {p.shortNum} · {p.label.split("(")[0].trim()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
