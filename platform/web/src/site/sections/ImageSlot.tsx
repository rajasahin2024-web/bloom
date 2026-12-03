import type { CSSProperties } from "react";

interface ImageSlotProps {
  shape?: "rect" | "rounded" | "circle" | "pill";
  placeholder?: string;
  src?: string;
  alt?: string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Public-site visual equivalent of the prototype's <image-slot> custom
 * element. Production pages only need the filled/empty presentation — the
 * prototype's design-time drag-and-drop persistence is intentionally not
 * ported into the runtime product.
 */
export function ImageSlot({
  shape = "rounded",
  placeholder = "Drop an image",
  src,
  alt = "",
  className,
  style,
}: ImageSlotProps) {
  return (
    <span
      className={`img-slot ${shape}${src ? " filled" : ""}${className ? ` ${className}` : ""}`}
      style={style}
      data-slot-shape={shape}
    >
      <span className="img-slot-frame">{src ? <img src={src} alt={alt} /> : null}</span>
      {!src && (
        <span className="img-slot-empty" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <circle cx="8.5" cy="10" r="1.5" />
            <path d="m21 15-4.2-4.2a1.4 1.4 0 0 0-2 0L7 18" />
          </svg>
          <span className="img-slot-cap">{placeholder}</span>
        </span>
      )}
      <span className="img-slot-ring" aria-hidden="true" />
    </span>
  );
}
