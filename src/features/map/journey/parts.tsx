import type { ReactNode } from "react"
import { Check, ChevronLeft, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { gBtn } from "@/features/game/shared/ui"
import starIcon from "@/assets/hud/star.webp"

/**
 * The journey's shared pieces, in the game's flat language (2 px navy outlines, no lip).
 * Literals of the town's light theme: navy #172e5b, cream #fbf3e4, gold #ffe27a → #f5b301, teal #2fc4d6 → #0491a5,
 * lime #b8ff9e → #8aff6b, coral #ff8a7a → #e0584a, muted #586989.
 */
export const lime =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#b8ff9e,#8aff6b_60%)] px-6 text-[calc(9.4px*var(--ts))] font-black text-[#172e5b] shadow-[inset_0_3px_0_rgb(255_255_255/.6)] transition-transform active:scale-95 disabled:opacity-45 disabled:active:scale-100"
export const gold =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] px-6 text-[calc(9.4px*var(--ts))] font-black text-[#172e5b] shadow-[inset_0_3px_0_rgb(255_255_255/.6)] transition-transform active:scale-95"
export const panel = "rounded-[20px] border-2 border-[#172e5b] bg-[#fbf3e4] text-[#172e5b]"

export function BackButton({ onClick, label = "رجوع" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} data-uisfx="back" aria-label={label} className={cn(gBtn, "size-11 shrink-0 rounded-full p-0")}>
      <ChevronLeft className="size-6" />
    </button>
  )
}

export function Stars({ n, className, size, animate = false }: { n: number; className?: string; size?: number; animate?: boolean }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${n} نجوم من 3`}>
      {[1, 2, 3].map((i) => (
        <img
          key={i}
          src={starIcon}
          alt=""
          draggable={false}
          className={cn("select-none", className, i > n ? "opacity-30 grayscale" : animate && "jr-star")}
          style={{ width: size, height: size, animationDelay: animate ? `${200 + i * 170}ms` : undefined }}
        />
      ))}
    </span>
  )
}

/** The bar of a task: one segment per question, lime once it's right. */
export function Segments({ total, done }: { total: number; done: number }) {
  return (
    <div role="progressbar" aria-label="التقدّم" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} dir="rtl" className="flex min-w-0 flex-1 gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="h-3 flex-1 overflow-hidden rounded-full border-2 border-[#172e5b] bg-white/70">
          <span className="block h-full bg-[#8aff6b] transition-[width] duration-300" style={{ width: i < done ? "100%" : "0%" }} />
        </span>
      ))}
    </div>
  )
}

/** The answer's verdict: what happened, why, and the one way on. */
export function Verdict({ ok, children, action, onNext }: { ok: boolean; children: ReactNode; action: string; onNext: () => void }) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-3 rounded-[14px] border-2 border-[#172e5b] p-2 motion-safe:animate-[game-rise_220ms_ease-out_both]",
        ok ? "bg-[#e4ffd9]" : "bg-[#ffe6e1]", // lime / coral at ~20 % on white
      )}
    >
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-full border-2 border-[#172e5b]", ok ? "bg-[#8aff6b]" : "bg-[#ff8a7a]")}>
        {ok ? <Check className="size-5" strokeWidth={3.5} /> : <X className="size-5" strokeWidth={3.5} />}
      </span>
      <p dir="auto" role="status" className="min-w-0 flex-1 text-start text-[calc(7.6px*var(--ts))] font-bold leading-snug">
        {children}
      </p>
      <button type="button" autoFocus onClick={onNext} data-uisfx="forward" className={cn(lime, "h-11 shrink-0 px-5 text-[calc(8.6px*var(--ts))]")}>
        {action}
      </button>
    </div>
  )
}
