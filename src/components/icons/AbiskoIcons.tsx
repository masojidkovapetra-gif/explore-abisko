import type { ComponentType, CSSProperties } from "react";

interface IconProps {
  className?: string;
  strokeWidth?: number;
  style?: CSSProperties;
}

export type AbiskoIconComponent = ComponentType<IconProps>;

/**
 * Iconic Lapporten (Čuonjávággi) U-shaped valley gate with Arctic sun/star peeking through.
 * Signature emblem of Abisko, Swedish Lapland.
 */
export function LapportenIcon({
  className = "h-5 w-5",
  strokeWidth = 1.9,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Arctic sun / polar star resting above the Lapporten saddle */}
      <circle cx="12" cy="6.2" r="2.1" />
      {/* Iconic Lapporten U-shaped mountain gateway */}
      <path d="M2.5 18.5 7 10.2c.6-1.1 1.7-1.1 2.2.1.7 1.6 1.6 2.9 2.8 2.9s2.1-1.3 2.8-2.9c.5-1.2 1.6-1.2 2.2-.1l4.5 8.3" />
      {/* Lake Torneträsk shoreline */}
      <path d="M2 18.5h20" />
    </svg>
  );
}

/**
 * Flowing Northern Lights aurora curtain dancing above an Arctic ridge.
 */
export function AuroraCurtainIcon({
  className = "h-5 w-5",
  strokeWidth = 1.9,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Flowing double aurora wave ribbon */}
      <path d="M3.5 11.5C6.5 6.5 9.5 13 12.5 7.5S18 4.5 20.5 7" />
      <path d="M4.5 15.5C7.5 11 10.5 16.5 13.5 11.5S18.5 9 20.5 11" />
      {/* Vertical light curtain rays */}
      <path d="M8.5 9.5v4.5" opacity="0.65" />
      <path d="M13 8v5.2" opacity="0.75" />
      <path d="M17.5 6.5v4.5" opacity="0.65" />
      {/* Distant Lapporten / valley baseline */}
      <path d="M3 19.5c3.5-1.5 6-1.5 9 0s5.5 1.5 9 0" />
    </svg>
  );
}

/**
 * Kungsleden (King's Trail) wooden portal gateway & Swedish mountain trail cross.
 */
export function KungsledenGateIcon({
  className = "h-5 w-5",
  strokeWidth = 1.9,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Kungsleden timber archway */}
      <path d="M4.5 7.5h15" />
      <path d="M6.5 7.5v12" />
      <path d="M17.5 7.5v12" />
      <path d="M6.5 10.5 9.5 7.5" />
      <path d="M17.5 10.5 14.5 7.5" />
      {/* Trail path winding through the gate toward peaks */}
      <path d="M10.2 19.5c.8-2.4 1.8-3.8 1.8-6.2" />
      <path d="M13.8 19.5c-.6-2-1.4-3.4-1.8-5.2" />
      <path d="M9.5 4.8h5" />
    </svg>
  );
}

/**
 * Swedish Fjällkartan folded mountain trail map with a peak marker.
 */
export function FjallMapIcon({
  className = "h-5 w-5",
  strokeWidth = 1.9,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z" />
      <path d="M9 4v13.5" opacity="0.6" />
      <path d="M15 6.5V20" opacity="0.6" />
      {/* Small Lapporten trail peak inside center fold */}
      <path d="m10.6 13.5 1.4-2.5 1.4 2.5" />
    </svg>
  );
}

/**
 * Scandinavian reindeer antlers & Arctic pine motif for Nature & Sápmi.
 */
export function ReindeerNatureIcon({
  className = "h-5 w-5",
  strokeWidth = 1.9,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Graceful symmetrical Arctic reindeer antlers */}
      <path d="M12 14.5C9.5 12 7 9.5 6.2 4.5" />
      <path d="M8.5 10.6 5 9.2" />
      <path d="M7.2 7.5 4.2 6" />
      <path d="M12 14.5c2.5-2.5 5-5 5.8-10" />
      <path d="M15.5 10.6 19 9.2" />
      <path d="M16.8 7.5 19.8 6" />
      {/* Minimalist deer head silhouette */}
      <path d="M9.6 14.5 12 20l2.4-5.5" />
      <path d="M9.8 14.6h4.4" />
    </svg>
  );
}

/**
 * Iconic Swedish winter mountain trail marker — the red St. Andrew's cross (Ledkryss).
 */
export function WinterCrossIcon({
  className = "h-4 w-4",
  strokeWidth = 2.2,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* St. Andrew's winter trail cross on a snow pole */}
      <path d="M12 4v16.5" />
      <path d="m7 6.5 10 8" />
      <path d="m17 6.5-10 8" />
      <path d="M8.5 20.5h7" />
    </svg>
  );
}

/**
 * Minimalist Sámi lávvu silhouette for Sámi Heritage & culture.
 */
export function LavvuSamiIcon({
  className = "h-4 w-4",
  strokeWidth = 1.9,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Crossed lávvu poles at top */}
      <path d="M10.2 3.5 19 19.5" />
      <path d="M13.8 3.5 5 19.5" />
      <path d="M3.5 19.5h17" />
      {/* Entrance opening */}
      <path d="M10 19.5 12 14l2 5.5" />
    </svg>
  );
}

/**
 * Arctic Cloudberry (Hjortron / Luomi) — "Lapland's Gold" 5-drupelet berry & twin leaves.
 */
export function CloudberryIcon({
  className = "h-4 w-4",
  strokeWidth = 1.85,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Plump cloudberry drupelets */}
      <circle cx="12" cy="6.8" r="2.3" />
      <circle cx="9.2" cy="9.6" r="2.3" />
      <circle cx="14.8" cy="9.6" r="2.3" />
      <circle cx="10.4" cy="12.6" r="2.1" />
      <circle cx="13.6" cy="12.6" r="2.1" />
      {/* Calyx stem & twin Lapland tundra leaves */}
      <path d="M12 14.7v5.3" />
      <path d="M12 17.5c-2.6-2.2-5.8-2-7.2.4 2.1 1.4 5.1 1.2 7.2-.4Z" />
      <path d="M12 17.5c2.6-2.2 5.8-2 7.2.4-2.1 1.4-5.1 1.2-7.2-.4Z" />
    </svg>
  );
}

/**
 * STF Fjällstation / Swedish Mountain Cabin with chimney & mountain backdrop.
 */
export function StfCabinIcon({
  className = "h-4 w-4",
  strokeWidth = 1.9,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Timber gable cabin & chimney */}
      <path d="M3 11.5 12 4.5l9 7" />
      <path d="M16.5 5v3" />
      <path d="M5.5 10v9.5h13V10" />
      {/* Warm mountain hut doorway & window */}
      <path d="M10.2 19.5v-4.8h3.6v4.8" />
      <path d="M3 19.5h18" />
    </svg>
  );
}

/**
 * Traditional Sámi Beaivi (Sun Wheel) diamond-octagon motif representing Sápmi heritage.
 */
export function SamiSunWheelIcon({
  className = "h-4 w-4",
  strokeWidth = 1.85,
  style,
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <polygon points="12,5.5 18.5,12 12,18.5 5.5,12" />
      <path d="M12 2.5v3" />
      <path d="M12 18.5v3" />
      <path d="M2.5 12h3" />
      <path d="M18.5 12h3" />
      <circle cx="12" cy="12" r="1.6" />
    </svg>
  );
}

