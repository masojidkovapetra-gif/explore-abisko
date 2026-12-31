import type { ArcticAnimalTrackType } from "@/data/natureDeepDive";

interface AnimalTrackCardProps {
  trackType: ArcticAnimalTrackType;
  title: string;
  sizeLabel: string;
  description: string;
}

function TrackGraphic({ trackType }: { trackType: ArcticAnimalTrackType }) {
  switch (trackType) {
    case "moose":
      return (
        <svg
          viewBox="0 0 120 96"
          className="h-20 w-24 shrink-0"
          role="img"
          aria-label="Moose hoof print and dewclaws"
        >
          {/* Left hoof half */}
          <path
            d="M56 14 C 46 18, 36 34, 34 52 C 33 62, 39 68, 46 67 C 52 66, 56 58, 57 44 Z"
            fill="currentColor"
            opacity="0.86"
          />
          {/* Right hoof half */}
          <path
            d="M64 14 C 74 18, 84 34, 86 52 C 87 62, 81 68, 74 67 C 68 66, 64 58, 63 44 Z"
            fill="currentColor"
            opacity="0.86"
          />
          {/* Dewclaws (seen in soft snow) */}
          <ellipse cx="44" cy="80" rx="5.5" ry="7.5" transform="rotate(-14 44 80)" fill="currentColor" opacity="0.62" />
          <ellipse cx="76" cy="80" rx="5.5" ry="7.5" transform="rotate(14 76 80)" fill="currentColor" opacity="0.62" />
        </svg>
      );

    case "reindeer":
      return (
        <svg
          viewBox="0 0 120 96"
          className="h-20 w-24 shrink-0"
          role="img"
          aria-label="Reindeer broad rounded hoof print"
        >
          {/* Left crescent hoof */}
          <path
            d="M54 14 C 34 18, 22 36, 26 56 C 29 68, 40 72, 48 66 C 53 62, 54 52, 48 44 C 44 38, 45 26, 54 14 Z"
            fill="currentColor"
            opacity="0.86"
          />
          {/* Right crescent hoof */}
          <path
            d="M66 14 C 86 18, 98 36, 94 56 C 91 68, 80 72, 72 66 C 67 62, 66 52, 72 44 C 76 38, 75 26, 66 14 Z"
            fill="currentColor"
            opacity="0.86"
          />
          {/* Wide dewclaws */}
          <ellipse cx="34" cy="81" rx="6" ry="6.5" transform="rotate(-22 34 81)" fill="currentColor" opacity="0.58" />
          <ellipse cx="86" cy="81" rx="6" ry="6.5" transform="rotate(22 86 81)" fill="currentColor" opacity="0.58" />
        </svg>
      );

    case "arctic-fox":
      return (
        <svg
          viewBox="0 0 120 96"
          className="h-20 w-24 shrink-0"
          role="img"
          aria-label="Arctic fox paw print"
        >
          {/* Central triangular heel pad */}
          <path
            d="M60 54 C 52 54, 44 63, 45 72 C 46 79, 53 81, 60 79 C 67 81, 74 79, 75 72 C 76 63, 68 54, 60 54 Z"
            fill="currentColor"
            opacity="0.82"
          />
          {/* 4 oval toe pads */}
          <ellipse cx="37" cy="46" rx="7" ry="10.5" transform="rotate(-22 37 46)" fill="currentColor" opacity="0.86" />
          <ellipse cx="52" cy="28" rx="7" ry="11" transform="rotate(-7 52 28)" fill="currentColor" opacity="0.86" />
          <ellipse cx="68" cy="28" rx="7" ry="11" transform="rotate(7 68 28)" fill="currentColor" opacity="0.86" />
          <ellipse cx="83" cy="46" rx="7" ry="10.5" transform="rotate(22 83 46)" fill="currentColor" opacity="0.86" />
          {/* Faint winter fur ring */}
          <ellipse cx="60" cy="52" rx="34" ry="36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.32" />
        </svg>
      );

    case "ptarmigan":
      return (
        <svg
          viewBox="0 0 120 96"
          className="h-20 w-24 shrink-0"
          role="img"
          aria-label="Willow grouse feathered footprint"
        >
          {/* Feathered center pad */}
          <ellipse cx="60" cy="64" rx="10" ry="8" fill="currentColor" opacity="0.58" />
          {/* Middle toe */}
          <path d="M56 60 L57 18 C57 14 63 14 63 18 L64 60 Z" fill="currentColor" opacity="0.86" />
          {/* Left toe */}
          <path d="M55 62 L30 33 C27 29 31 24 35 28 L59 58 Z" fill="currentColor" opacity="0.86" />
          {/* Right toe */}
          <path d="M65 62 L90 33 C93 29 89 24 85 28 L61 58 Z" fill="currentColor" opacity="0.86" />
          {/* Tiny rear toe */}
          <path d="M57 69 L57 82 C57 85 63 85 63 82 L63 69 Z" fill="currentColor" opacity="0.62" />
          {/* Subtle feather fringe */}
          <ellipse cx="60" cy="48" rx="36" ry="34" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 4" opacity="0.32" />
        </svg>
      );

    case "golden-eagle":
      return (
        <svg
          viewBox="0 0 120 96"
          className="h-20 w-24 shrink-0"
          role="img"
          aria-label="Golden eagle soaring wingspan silhouette"
        >
          {/* Distinct broad dihedral soaring silhouette */}
          <path
            d="M60 44
               C 50 40, 32 24, 14 26
               L 10 30 L 18 33 L 12 37 L 20 39 L 15 43
               C 26 48, 42 52, 52 54
               L 48 70 C 55 74, 65 74, 72 70
               L 68 54
               C 78 52, 94 48, 105 43
               L 100 39 L 108 37 L 102 33 L 110 30 L 106 26
               C 88 24, 70 40, 60 44 Z"
            fill="currentColor"
            opacity="0.84"
          />
        </svg>
      );

    case "arctic-char":
      return (
        <svg
          viewBox="0 0 120 96"
          className="h-20 w-24 shrink-0"
          role="img"
          aria-label="Arctic char fish silhouette"
        >
          <path
            d="M16 48
               C 28 31, 56 26, 80 38
               C 86 41, 90 44, 94 44
               L 108 31 L 103 48 L 108 65 L 94 52
               C 90 52, 86 55, 80 58
               C 56 70, 28 65, 16 48 Z"
            fill="currentColor"
            opacity="0.84"
          />
          <circle cx="32" cy="45" r="2.6" fill="var(--bg-surface-solid)" />
          <path
            d="M42 60 C 48 64, 54 65, 58 63"
            stroke="var(--bg-surface-solid)"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />
          {/* Subtle water ripples */}
          <path d="M18 76 C 34 72, 46 80, 62 76 C 78 72, 90 80, 104 76" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.35" />
        </svg>
      );
  }
}

export function AnimalTrackCard({
  trackType,
  title,
  sizeLabel,
  description,
}: AnimalTrackCardProps) {
  return (
    <div
      className="flex items-center gap-3 rounded-2xl border p-3"
      style={{
        background:
          "linear-gradient(135deg, color-mix(in srgb, var(--season-soft) 72%, var(--bg-surface-solid) 28%) 0%, var(--bg-surface-solid) 100%)",
        borderColor: "color-mix(in srgb, var(--season-primary) 22%, var(--border-subtle) 78%)",
      }}
    >
      <div
        className="flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-solid)]/90 text-[var(--season-primary)]"
      >
        <TrackGraphic trackType={trackType} />
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--season-primary)]">
            {title}
          </p>
          <span className="mono-num rounded-full bg-[var(--bg-surface-subtle)] px-2 py-0.5 text-[9.5px] font-bold text-[var(--text-primary)]">
            {sizeLabel}
          </span>
        </div>
        <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
          {description}
        </p>
      </div>
    </div>
  );
}
