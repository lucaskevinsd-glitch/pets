import { Bone, type LucideIcon } from "lucide-react";
import type * as React from "react";
import type { ReactNode } from "react";

export function CoinBadge({ coins }: { coins: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 text-sm font-bold text-[var(--text)] shadow-sm ring-1 ring-[var(--border)]">
      <Bone className="h-4 w-4 text-[var(--coin)]" aria-hidden="true" />
      {coins}
      <span className="text-xs font-normal text-[var(--dim)]">骨头币</span>
    </span>
  );
}

export function StatBar({ label, value, color, icon: Icon }: { label: string; value: number; color: string; icon?: LucideIcon }) {
  const low = value < 35;
  return (
    <div className="flex items-center gap-2">
      <span className="flex w-14 shrink-0 items-center gap-1 text-xs text-[var(--dim)]">
        {Icon && <Icon className="h-3.5 w-3.5 shrink-0" style={{ color }} aria-hidden="true" />}
        {label}
      </span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-alt)]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${Math.max(4, Math.min(100, value))}%`, background: low ? "#F2708A" : color }}
        />
      </div>
      <span className={`w-8 shrink-0 text-right text-xs font-semibold ${low ? "text-[var(--accent-strong)]" : "text-[var(--text)]"}`}>
        {Math.round(value)}
      </span>
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-display text-lg text-[var(--text)]">{children}</h2>;
}

export function Bubble({ text }: { text: string }) {
  return (
    <div className="bubble-pop relative mx-auto w-fit max-w-[85%] rounded-2xl bg-[var(--surface)] px-4 py-2 text-center text-sm text-[var(--text)] shadow-md ring-1 ring-[var(--border)]">
      {text}
      <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-[var(--surface)] ring-1 ring-[var(--border)]" style={{ clipPath: "polygon(100% 0, 0 100%, 100% 100%)" }} />
    </div>
  );
}

/**
 * A one-shot burst of little hearts and stars, rendered inside a relatively
 * positioned parent. Remount with a fresh `burstKey` to replay. Purely
 * decorative feedback for interactions (feed / pet / bath / play).
 */
const FX_PARTICLES: { left: string; top: string; dx: number; rot: number; delay: number; size: number; kind: "heart" | "star" }[] = [
  { left: "38%", top: "30%", dx: -34, rot: -18, delay: 0, size: 17, kind: "heart" },
  { left: "52%", top: "24%", dx: 10, rot: 12, delay: 0.06, size: 14, kind: "star" },
  { left: "62%", top: "32%", dx: 36, rot: 22, delay: 0.12, size: 16, kind: "heart" },
  { left: "44%", top: "38%", dx: -16, rot: -8, delay: 0.18, size: 12, kind: "star" },
  { left: "58%", top: "40%", dx: 24, rot: 16, delay: 0.24, size: 13, kind: "heart" },
  { left: "48%", top: "28%", dx: -4, rot: 6, delay: 0.3, size: 11, kind: "star" },
];

export function ParticleBurst({ burstKey, variant = "mixed" }: { burstKey: number; variant?: "mixed" | "stars" }) {
  if (burstKey <= 0) return null;
  return (
    <div key={burstKey} className="pointer-events-none absolute inset-0 z-30" aria-hidden="true">
      {FX_PARTICLES.map((p, i) => (
        <span
          key={i}
          className="fx-particle"
          style={{
            left: p.left, top: p.top, width: p.size, height: p.size,
            animationDelay: `${p.delay}s`,
            "--fx-dx": `${p.dx}px`,
            "--fx-rot": `${p.rot}deg`,
          } as React.CSSProperties}
        >
          {variant === "stars" || p.kind === "star" ? (
            <svg viewBox="0 0 24 24" className="h-full w-full"><path d="M 12 2.5 L 14.6 8.9 L 21.4 9.5 L 16.2 13.9 L 17.9 20.5 L 12 16.9 L 6.1 20.5 L 7.8 13.9 L 2.6 9.5 L 9.4 8.9 Z" fill="#F5B942" stroke="#D99A26" strokeWidth="1" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-full w-full"><path d="M 12 21 C 5 15.5 2.5 11.5 2.5 8.2 C 2.5 5 5 2.8 7.8 2.8 C 9.6 2.8 11.2 3.8 12 5.2 C 12.8 3.8 14.4 2.8 16.2 2.8 C 19 2.8 21.5 5 21.5 8.2 C 21.5 11.5 19 15.5 12 21 Z" fill="#F2708A" /></svg>
          )}
        </span>
      ))}
    </div>
  );
}

export function PrimaryButton({
  children, onClick, disabled, className = "",
}: {
  children: ReactNode; onClick?: () => void; disabled?: boolean; className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-h-11 rounded-full bg-[var(--accent)] px-6 py-2.5 font-display text-base text-white shadow-md transition active:scale-95 disabled:opacity-45 ${className}`}
    >
      {children}
    </button>
  );
}
