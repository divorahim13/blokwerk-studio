import type { SVGProps } from "react";

type GlyphProps = SVGProps<SVGSVGElement>;

export function IconHeroStage({ className = "w-4 h-4", ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="4.5" width="18" height="15" rx="3" />
      <path d="M3 9h18" opacity="0.35" />
      <path d="M8 13h8" />
      <path d="M10 16h4" opacity="0.65" />
    </svg>
  );
}

export function IconBentoMatrix({ className = "w-4 h-4", ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="3.5" y="3.5" width="17" height="7.5" rx="2" />
      <rect x="3.5" y="13.5" width="7.5" height="7" rx="2" />
      <rect x="13" y="13.5" width="7.5" height="7" rx="2" />
    </svg>
  );
}

export function IconFinishDial({ className = "w-4 h-4", ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="8.25" />
      <path d="M12 3.75v16.5" />
      <path d="M12 7.5a4.5 4.5 0 0 1 0 9" fill="currentColor" fillOpacity="0.16" />
    </svg>
  );
}

export function IconLineupGrid({ className = "w-4 h-4", ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="3.5" y="3.5" width="7.25" height="7.25" rx="2" />
      <rect x="13.25" y="3.5" width="7.25" height="7.25" rx="2" />
      <rect x="3.5" y="13.25" width="7.25" height="7.25" rx="2" />
      <rect x="13.25" y="13.25" width="7.25" height="7.25" rx="2" />
    </svg>
  );
}

export function IconSpecsAccordion({ className = "w-4 h-4", ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="3.5" y="4.5" width="17" height="4" rx="1.5" />
      <path d="M3.5 12h17" />
      <path d="M3.5 16h12" opacity="0.7" />
      <path d="M3.5 19.5h17" opacity="0.35" />
    </svg>
  );
}

export function IconActionCapsule({ className = "w-4 h-4", ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="6.5" width="18" height="11" rx="5.5" />
      <path d="M8.5 12h6" />
      <path d="M12.5 9.5 15 12l-2.5 2.5" />
    </svg>
  );
}

export function IconChipSilicon({ className = "w-5 h-5", ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
      <rect x="9.25" y="9.25" width="5.5" height="5.5" rx="1" fill="currentColor" fillOpacity="0.16" />
      <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
    </svg>
  );
}

export function IconRingTitanium({ className = "w-5 h-5", ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <circle cx="9.75" cy="12" r="5.5" />
      <circle cx="14.25" cy="12" r="5.5" opacity="0.6" />
    </svg>
  );
}

export function IconCellPower({ className = "w-5 h-5", ...props }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="3.5" y="6.5" width="15.5" height="11" rx="2.5" />
      <path d="M20.5 10v4" />
      <rect x="6.5" y="9.25" width="9.5" height="5.5" rx="1" fill="currentColor" fillOpacity="0.2" />
    </svg>
  );
}
