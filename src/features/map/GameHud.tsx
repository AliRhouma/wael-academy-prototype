import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useAuth } from "@/stores/useAuth"
import waelCoin from "@/assets/ui/wael_coin.webp"
import avatarArt from "@/assets/hud/avatar.webp"
import shopIcon from "@/assets/hud/shop.webp"
import buildIcon from "@/assets/hud/build.webp"
import trophyIcon from "@/assets/hud/trophy.webp"
import chatIcon from "@/assets/hud/chat.webp"
import studyIcon from "@/assets/hud/study.webp"
import calendarIcon from "@/assets/hud/calendar.webp"
import recordingsIcon from "@/assets/hud/recordings.webp"
import starIcon from "@/assets/hud/star.webp"

/**
 * The game app's town HUD — a city-builder's layout (corners for the controls, the middle for the town),
 * drawn in the play skin with 3D icons made in Scenario (`src/assets/hud/`):
 *
 *   top left     the student's 3D avatar with their level on a star, their name; under it 🏆 then 💬
 *   top right    the resource bars: Wael coins and points (a dark bar, a fill, the number, the 3D icon at
 *                its end); under them « Shop »
 *   bottom left  « نحب نقرا » (study), then calendar and recordings
 *   bottom right « طوّر مدينتك » (build)
 *
 * Display only: the numbers are the prototype's (no economy engine); every button answers — the ones whose
 * screen isn't built yet say so (`onSoon`).
 *
 * Colours on painted art are literals of the light theme (navy #172e5b, deep teal #0b2d3a, gold #f5b301,
 * teal #0491a5): the town never flips to dark, so neither does its HUD.
 */
export function GameHud({ level, onSoon, onBuild }: { level: number; onSoon: (what: string) => void; onBuild: () => void }) {
  const user = useAuth((s) => s.currentUser)
  const name = user?.name?.split(" ")[0] ?? "ضيف"
  const soon = (what: string) => () => {
    sfx("open")
    onSoon(what)
  }
  return (
    <div className="pointer-events-none absolute inset-0 z-30" dir="ltr">
      {/* top left: avatar + name, then trophy and chat */}
      <div className="absolute flex flex-col items-start gap-2.5" style={{ left: "calc(var(--gs-left) + 10px)", top: "calc(var(--gs-top) + 6px)" }}>
        <div className="flex items-center gap-2">
          <button type="button" onClick={soon("بروفيلك")} aria-label="بروفيلي" className={cn(square, "relative size-14 overflow-visible p-0")}>
            <img src={avatarArt} alt="" draggable={false} className="size-full select-none rounded-[13px] object-cover" />
            {/* the level, on a 3D star at the corner */}
            <span className="absolute -left-2.5 -top-2.5 grid size-8 place-items-center">
              <img src={starIcon} alt="" aria-hidden draggable={false} className="absolute inset-0 size-full select-none" />
              <span className="relative text-[calc(7.4px*var(--ts))] font-black tabular-nums text-white [text-shadow:0_1px_0_#172e5b,0_0_3px_#172e5b]">{level}</span>
            </span>
          </button>
          <p dir="rtl" className="max-w-32 truncate text-[calc(10px*var(--ts))] font-black text-white [text-shadow:0_2px_0_rgb(23_46_91/.7),0_0_6px_rgb(23_46_91/.45)]">
            {name}
          </p>
        </div>
        <IconSquare icon={trophyIcon} label="الترتيب" onClick={soon("الترتيب")} />
        <IconSquare icon={chatIcon} label="الشات" onClick={soon("الشات")} />
      </div>

      {/* top right: the resource bars, then the shop */}
      <div className="absolute flex flex-col items-end gap-2" style={{ right: "calc(var(--gs-right) + 10px)", top: "calc(var(--gs-top) + 8px)" }}>
        <ResourceBar icon={waelCoin} value={1250} max={2000} fill="#f5b301" edge="#c98a00" label="العملات" />
        <ResourceBar icon={starIcon} value={340} max={1000} fill="#0491a5" edge="#036b7a" label="النقاط" />
        <button
          type="button"
          onClick={soon("المتجر")}
          className={cn(square, "pointer-events-auto mt-2 flex h-[76px] w-[72px] flex-col gap-0 p-1 pb-1.5")}
          style={{ background: "#fff4d6" }}
          // #fff4d6 — a warm cream for the shop (the coin's family), not a new hue
        >
          <img src={shopIcon} alt="" aria-hidden draggable={false} className="size-12 select-none object-contain" />
          <span className="text-[calc(8px*var(--ts))] font-black leading-none text-[#172e5b]">Shop</span>
        </button>
      </div>

      {/* bottom left: study, then calendar and recordings */}
      <div className="absolute flex items-end gap-2.5" style={{ left: "calc(var(--gs-left) + 10px)", bottom: "calc(var(--gs-bottom) + 8px)" }}>
        <BigButton icon={studyIcon} label="نحب نقرا" tone="teal" onClick={soon("نحب نقرا")} />
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-[20px] border-2 border-[#172e5b] bg-[#0b2d3a]/75 p-1.5 shadow-[0_3px_0_rgb(0_0_0/.3)]">
          <IconSquare icon={calendarIcon} label="الرزنامة" onClick={soon("الرزنامة")} small />
          <IconSquare icon={recordingsIcon} label="التسجيلات" onClick={soon("التسجيلات")} small />
        </div>
      </div>

      {/* bottom right: build */}
      <div className="absolute" style={{ right: "calc(var(--gs-right) + 10px)", bottom: "calc(var(--gs-bottom) + 8px)" }}>
        <BigButton
          icon={buildIcon}
          label="طوّر مدينتك"
          tone="lime"
          onClick={() => {
            sfx("open")
            onBuild()
          }}
        />
      </div>
    </div>
  )
}

/** The play skin's game piece: white, a flat 2 px navy line and a 3 px lip that collapses under the finger. */
const square =
  "pointer-events-auto inline-flex items-center justify-center rounded-2xl border-2 border-[#172e5b] bg-white shadow-[0_3px_0_#172e5b] transition-[translate,box-shadow] duration-100 active:translate-y-[3px] active:shadow-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0491a5]"

function IconSquare({ icon, label, onClick, small = false }: { icon: string; label: string; onClick: () => void; small?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cn(square, small ? "size-12 p-1" : "size-[52px] p-1")}>
      <img src={icon} alt="" aria-hidden draggable={false} className="size-full select-none object-contain" />
    </button>
  )
}

/** The two big corner buttons: the 3D icon on top, the label under it, inside one chunky tile. */
function BigButton({ icon, label, tone, onClick }: { icon: string; label: ReactNode; tone: "lime" | "teal"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "pointer-events-auto flex h-[86px] w-[92px] flex-col items-center justify-end gap-0.5 rounded-[20px] border-2 border-[#172e5b] p-1.5 pb-2 transition-[translate,box-shadow] duration-100 active:translate-y-[4px] active:shadow-none",
        "focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0491a5]",
        tone === "lime" ? "bg-[#8aff6b] shadow-[0_4px_0_#5bcd3f,0_6px_0_#172e5b]" : "bg-[#0491a5] shadow-[0_4px_0_#036b7a,0_6px_0_#172e5b]",
        // lime #8aff6b / #5bcd3f and teal #0491a5 / #036b7a — the play skin's CTA and brand, as light-theme literals
      )}
    >
      <img src={icon} alt="" aria-hidden draggable={false} className="-mt-5 size-[54px] select-none object-contain drop-shadow-[0_3px_3px_rgb(0_0_0/.25)]" />
      <span dir="rtl" className={cn("whitespace-nowrap text-[calc(8.4px*var(--ts))] font-black leading-none", tone === "lime" ? "text-[#172e5b]" : "text-white [text-shadow:0_1px_0_#036b7a]")}>
        {label}
      </span>
    </button>
  )
}

/** A resource: a dark bar filling toward its cap, the number on it, its 3D icon overlapping the end. */
function ResourceBar({ icon, value, max, fill, edge, label }: { icon: string; value: number; max: number; fill: string; edge: string; label: string }) {
  return (
    <div className="relative flex h-8 items-center pe-4" aria-label={`${label} ${value}`} role="img">
      <div className="relative h-7 w-40 overflow-hidden rounded-full border-2 border-[#172e5b] bg-[#0b2d3a]/80 shadow-[0_2px_0_rgb(0_0_0/.3)]">
        <div className="absolute inset-y-0 right-0 rounded-full" style={{ width: `${Math.min(1, value / max) * 100}%`, background: fill, boxShadow: `inset 0 -4px 0 ${edge}` }} />
        <span className="absolute inset-y-0 right-6 flex items-center text-[calc(9px*var(--ts))] font-black tabular-nums text-white [text-shadow:0_1px_0_#172e5b,0_0_3px_#172e5b]">
          {value.toLocaleString("fr-FR")}
        </span>
      </div>
      <img src={icon} alt="" aria-hidden draggable={false} className="absolute -right-1 size-10 select-none object-contain drop-shadow-[0_2px_2px_rgb(0_0_0/.3)]" />
    </div>
  )
}
