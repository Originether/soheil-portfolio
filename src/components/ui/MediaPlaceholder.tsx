import type { MediaRatio, MediaType } from "@/data/projects";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<MediaType, string> = {
  video: "Video",
  image: "Image",
  photo: "Photo",
  render: "3D render",
};

function Icon({ type }: { type: MediaType }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    className: "size-6 md:size-7",
    "aria-hidden": true,
  } as const;
  switch (type) {
    case "video":
      return (
        <svg {...common}>
          <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
          <path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "photo":
      return (
        <svg {...common}>
          <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h2l1.5-2h6L16.5 6h2A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-9Z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
      );
    case "render":
      return (
        <svg {...common}>
          <path d="m12 2.8 8 4.6v9.2l-8 4.6-8-4.6V7.4l8-4.6Z" />
          <path d="m4 7.4 8 4.6 8-4.6M12 12v9.2" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <circle cx="9" cy="9.5" r="1.8" />
          <path d="m3.5 17 5-5 4 4 3-3 5 5" />
        </svg>
      );
  }
}

export type MediaPlaceholderProps = {
  type: MediaType;
  ratio?: MediaRatio | "fill";
  label?: string;
  alt?: string;
  className?: string;
};

/**
 * Placeholder de média : dégradé dans la couleur du projet courant (variables
 * --p-base / --p-deep / --p-accent si présentes, sinon neutres), icône + label.
 */
export function MediaPlaceholder({ type, ratio = "16/9", label, alt, className }: MediaPlaceholderProps) {
  const text = label ?? `${TYPE_LABEL[type]}${ratio !== "fill" ? ` — ${ratio.replace("/", ":")}` : ""}`;
  return (
    <div
      role="img"
      aria-label={alt ? `${alt} (media coming soon)` : `${text} (media coming soon)`}
      className={cn(
        "isolate overflow-hidden rounded-[inherit] text-[color:var(--p-on,var(--ph-ink))]",
        ratio === "fill" ? "absolute inset-0" : "relative w-full",
        className,
      )}
      style={{
        aspectRatio: ratio === "fill" ? undefined : ratio,
        background:
          "radial-gradient(120% 90% at 15% 10%, color-mix(in oklab, var(--p-accent, var(--ph-accent)) 38%, transparent), transparent 60%), linear-gradient(140deg, var(--p-base, var(--ph-base)) 0%, var(--p-deep, var(--ph-deep)) 100%)",
      }}
    >
      {/* Lignes fines décoratives */}
      <span
        aria-hidden
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(currentColor 0.5px, transparent 0.5px), linear-gradient(90deg, currentColor 0.5px, transparent 0.5px)",
          backgroundSize: "48px 48px",
        }}
      />
      <svg aria-hidden className="absolute inset-0 h-full w-full opacity-[0.16]" preserveAspectRatio="none">
        <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" strokeWidth="0.6" />
        <line x1="100%" y1="0" x2="0" y2="100%" stroke="currentColor" strokeWidth="0.6" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
        <span className="grid size-12 place-items-center rounded-full border border-current/30 bg-current/10 backdrop-blur-sm md:size-14">
          <Icon type={type} />
        </span>
        <span className="text-eyebrow rounded-full bg-[color-mix(in_oklab,var(--p-deep,var(--ph-deep))_70%,transparent)] px-3 py-1.5 backdrop-blur-sm">{text}</span>
      </div>
      <span className="text-eyebrow absolute left-3 top-3 opacity-70">{TYPE_LABEL[type]}</span>
    </div>
  );
}
