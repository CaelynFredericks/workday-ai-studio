import { cn } from "@/lib/utils";

/** The app's own mark: a gold tile with an "A" whose peak is a lit point. Also used as the assistant's avatar. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="AI Workplace Productivity Assistant"
      className={cn("size-9 shrink-0", className)}
    >
      <defs>
        <linearGradient id="brand-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--gold-soft)" />
          <stop offset="0.35" stopColor="var(--gold)" />
          <stop offset="1" stopColor="var(--gold-deep)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#brand-gold)" />
      <path
        d="M18 46 32 16l14 30M25 36h14"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="16" r="4.5" fill="var(--card)" />
    </svg>
  );
}
