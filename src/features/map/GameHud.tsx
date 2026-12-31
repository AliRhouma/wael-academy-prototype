import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useAuth } from "@/stores/useAuth"
import { useGuestProfile } from "./guestProfile"
import waelCoin from "@/assets/ui/wael_coin.webp"
import avatarArt from "@/assets/hud/avatar.webp"
import shopIcon from "@/assets/hud/shop.webp"
import buildIcon from "@/assets/hud/build.webp"
import trophyIcon from "@/assets/hud/trophy.webp"
import chatIcon from "@/assets/hud/chat.webp"
import studyIcon from "@/assets/hud/study.webp"
import roomIcon from "@/assets/room/study-room.webp"
import { useRoom } from "./room/roomStore"
import calendarIcon from "@/assets/hud/calendar.webp"
import recordingsIcon from "@/assets/hud/recordings.webp"
import { useJourney } from "./journey/journeyStore"
import starIcon from "@/assets/hud/star.webp"

/**
 * The game app's town HUD — a city-builder's layout (corners for the controls, the middle for the town),
 * drawn in the play skin with 3D icons made in Scenario (`src/assets/hud/`):
 *
 *   top left     the student's 3D avatar with their level on a star, their name; under it 🏆, 💬 (opens `ChatPanel`), then the study rooms (`room/RoomLayer`)
 *   top right    the resource bars: Wael coins and points (a dark bar, a fill, the number, the 3D icon at
 *                its end)
 *   right centre « Shop »
 *   bottom left  « نحب نقرا » (study: opens the study panel, `StudyPanel`), then calendar and recordings
 *   bottom right « طوّر مدينتك » (build)
 *
 * The coins are the shop's (`townDecor.ts`, spent and given back as the student builds); the points are the
 * prototype's, and grow with the journeys (`journey/journeyStore.ts`). Every button answers — the ones whose
 * screen isn't built yet say so (`onSoon`).
 *
 * Colours on painted art are literals of the light theme (navy #172e5b, deep teal #0b2d3a, gold #f5b301,
 * teal #0491a5): the town never flips to dark, so neither does its HUD.
 */
export function GameHud({ level, coins, onSoon, onBuild, onShop, onStudy, onChat, onRoom, onProfile, onCalendar }: { level: number; coins: number; onSoon: (what: string) => void; onBuild: () => void; onShop: () => void; onStudy: () => void; onChat: () => void; onRoom: () => void; onProfile: () => void; onCalendar: () => void }) {
  const user = useAuth((s) => s.currentUser)
  const points = useJourney((s) => s.points)
  const guest = useGuestProfile((s) => s.profile.name)
  const name = (user?.name ?? guest).split(" ")[0]
  const inRoom = useRoom((s) => !!s.room)
  const soon = (what: string) => () => {
    sfx("open")
    onSoon(what)
  }
  return (
    <div className="pointer-events-none absolute inset-0 z-30 [container-type:size]" dir="ltr">
      {/* top left: avatar + name, then trophy and chat */}
      <div className="absolute flex flex-col items-start gap-2.5" style={{ left: "calc(var(--gs-left) + 10px)", top: "calc(var(--gs-top) + 6px)" }}>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => {
              sfx("open")
              onProfile()
            }} aria-label="بروفيلي" className={cn(square, "relative size-[60px] overflow-visible p-[3px]")}>
            <img src={avatarArt} alt="" draggable={false} className="size-full select-none rounded-[8px] object-cover" />
            {/* the level, on a 3D star at the corner */}
            <span className="absolute -left-2.5 -top-2.5 grid size-8 place-items-center">
              <img src={starIcon} alt="" aria-hidden draggable={false} className="absolute inset-0 size-full select-none" />
              <span className={cn(outlined, "relative text-[calc(7.6px*var(--ts))] tabular-nums [-webkit-text-stroke:2.5px_#172e5b]")}>{level}</span>
            </span>
          </button>
          <p dir="rtl" className={cn(outlined, "max-w-32 truncate text-[calc(10.5px*var(--ts))]")}>
            {name}
          </p>
        </div>
        <IconSquare icon={trophyIcon} label="الترتيب" onClick={soon("الترتيب")} size="sm" />
        {/* chat, study room: one under the other, side by side on a short phone (they would meet « نحب نقرا ») */}
        <div className="flex flex-col gap-2.5 [@container(max-height:400px)]:flex-row">
          <IconSquare
            icon={chatIcon}
            label="الشات"
            size="lg"
            onClick={() => {
              sfx("open")
              onChat()
            }}
          />
          {/* study together: under the chat; a lime dot while a room is still open behind the town */}
          <div className="relative">
            <IconSquare
              icon={roomIcon}
              label={inRoom ? "ارجع للروم" : "نقراو مع بعضنا"}
              size="lg"
              onClick={() => {
                sfx("open")
                onRoom()
              }}
            />
            {inRoom && <span aria-hidden className="absolute -right-1.5 -top-1.5 size-[18px] rounded-full border-2 border-[#172e5b] bg-[#8cc63f]" />}
          </div>
        </div>
      </div>

      {/* top right: the resource bars */}
      <div className="absolute flex flex-col items-end gap-2" style={{ right: "calc(var(--gs-right) + 10px)", top: "calc(var(--gs-top) + 8px)" }}>
        <ResourceBar icon={waelCoin} value={coins} max={1_500_000} fill="#f5b301" edge="#c98a00" label="العملات" />
        <ResourceBar icon={starIcon} value={points} max={1000} fill="#0491a5" edge="#036b7a" label="النقاط" />
      </div>

      {/* right centre: the shop */}
      <div className="absolute top-1/2 -translate-y-1/2" style={{ right: "calc(var(--gs-right) + 10px)" }}>
          <button
            type="button"
            onClick={() => {
              sfx("open")
              onShop()
            }}
            className={cn(tile, "size-[60px] p-1 pb-1.5 bg-[linear-gradient(#2fc4d6,#0491a5)] shadow-[inset_0_3px_0_rgb(255_255_255/.45)]")}
            // the shop stands out in the brand teal (#0491a5, its darker edge #036b7a), as the reference's coloured shop tile
          >
            <img src={shopIcon} alt="" aria-hidden draggable={false} className="-mt-2 size-[40px] select-none object-contain drop-shadow-[0_2px_2px_rgb(0_0_0/.3)]" />
            <span className={cn(outlined, "text-[calc(7.6px*var(--ts))] leading-none")}>Shop</span>
          </button>
      </div>

      {/* bottom left: study, then calendar and recordings */}
      <div className="absolute flex items-end gap-2.5" style={{ left: "calc(var(--gs-left) + 10px)", bottom: "calc(var(--gs-bottom) + 8px)" }}>
        <BigButton
          icon={studyIcon}
          label="نحب نقرا"
          onClick={() => {
            sfx("open")
            onStudy()
          }}
        />
        {/* the dark tray of the reference, its small buttons side by side with a divider */}
        <div className="pointer-events-auto flex items-center rounded-[12px] border-2 border-[#172e5b] bg-[#0b2d3a]/85 p-1.5 shadow-[inset_0_2px_0_rgb(255_255_255/.12)]">
          <IconSquare icon={calendarIcon} label="الرزنامة" onClick={() => {
            sfx("open")
            onCalendar()
          }} size="xs" />
          <span aria-hidden className="mx-1.5 h-9 w-0.5 rounded-full bg-white/20" />
          <IconSquare icon={recordingsIcon} label="التسجيلات" onClick={soon("التسجيلات")} size="xs" />
        </div>
      </div>

      {/* bottom right: build */}
      <div className="absolute" style={{ right: "calc(var(--gs-right) + 10px)", bottom: "calc(var(--gs-bottom) + 8px)" }}>
        <BigButton
          icon={buildIcon}
          label="طوّر مدينتك"
          onClick={() => {
            sfx("open")
            onBuild()
          }}
        />
      </div>
    </div>
  )
}

/**
 * A city-builder tile, as in the reference: square with small corners, a cream face lit from above (a light
 * top highlight) and an even 2 px navy line all round — NO bottom lip (the game HUD's buttons sit flat; the
 * user rejected the thicker bottom edge). A press squashes it a little instead.
 * #fffaf0 → #f1e4c8 cream (the tower card's family), navy #172e5b — light-theme literals on painted art.
 */
const square =
  "pointer-events-auto inline-flex items-center justify-center rounded-[11px] border-2 border-[#172e5b] bg-[linear-gradient(#fffaf0,#f1e4c8)] shadow-[inset_0_2px_0_rgb(255_255_255/.9)] transition-transform duration-100 active:scale-95 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0491a5]"

/** Chunky game text: white, a thick navy outline drawn under the fill. */
const outlined = "font-black text-white [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill]"

function IconSquare({ icon, label, onClick, size = "md" }: { icon: string; label: string; onClick: () => void; size?: "xs" | "sm" | "md" | "lg" }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cn(square, SQUARE[size])}>
      <img src={icon} alt="" aria-hidden draggable={false} className="size-full select-none object-contain" />
    </button>
  )
}

/**
 * Sizes taken from the user's city-builder reference (a 1600 px-wide screen) scaled to the game's 926 pt landscape
 * phone (× 0.58): the big corner buttons and the selected building's action tiles are one size (80 px — the
 * reference's 130–137 px), the avatar, the clan chat and the shop 60 px (104 px), the trophy 48 px (80 px), the
 * tray's buttons 44 px (75 px).
 */
export const BIG = "size-[80px]"
const SQUARE = { xs: "size-11 p-1", sm: "size-12 p-1", md: "size-[52px] p-1", lg: "size-[60px] p-1" } as const

/** A coloured tile (the shop, the big buttons): small corners, an even 2 px navy line, no lip; a press squashes it. */
const tile =
  "pointer-events-auto flex flex-col items-center justify-end gap-0.5 rounded-[12px] border-2 border-[#172e5b] p-1.5 pb-2 transition-transform duration-100 active:scale-95 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#0491a5]"

/**
 * The two big corner buttons, as the reference's: a gold tile lit from above (a pale top band), an even navy
 * line and no bottom lip, the 3D icon filling its top, the label at the bottom in white with a thick navy outline.
 * Gold #ffe27a → #f5b301 with its edge #c98a00 — the coin's family (--accent-500 is #c98a00).
 */
function BigButton({ icon, label, onClick }: { icon: string; label: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(tile, `${BIG} bg-[linear-gradient(#ffe27a,#f5b301_60%)] shadow-[inset_0_3px_0_rgb(255_255_255/.6)]`)}
    >
      <img src={icon} alt="" aria-hidden draggable={false} className="-mt-3 size-[54px] select-none object-contain drop-shadow-[0_3px_3px_rgb(0_0_0/.25)]" />
      <span dir="rtl" className={cn(outlined, "whitespace-nowrap text-[calc(8.4px*var(--ts))] leading-none")}>
        {label}
      </span>
    </button>
  )
}

/** A resource: a dark bar filling toward its cap, the number on it, its 3D icon overlapping the end. */
function ResourceBar({ icon, value, max, fill, edge, label }: { icon: string; value: number; max: number; fill: string; edge: string; label: string }) {
  return (
    <div className="relative flex h-8 items-center pe-4" aria-label={`${label} ${value}`} role="img">
      <div className="relative h-7 w-44 overflow-hidden rounded-full border-2 border-[#172e5b] bg-[#0b2d3a]/80 shadow-[inset_0_2px_3px_rgb(0_0_0/.35)]">
        <div
          className="absolute inset-y-0 right-0 rounded-full"
          style={{ width: `${Math.min(1, value / max) * 100}%`, background: `linear-gradient(rgb(255 255 255 / .35), transparent 55%), ${fill}`, boxShadow: `inset 0 -4px 0 ${edge}` }}
        />
        <span className={cn(outlined, "absolute inset-y-0 right-7 flex items-center text-[calc(9.4px*var(--ts))] tabular-nums [-webkit-text-stroke:2.5px_#172e5b]")}>
          {value.toLocaleString("fr-FR")}
        </span>
      </div>
      <img src={icon} alt="" aria-hidden draggable={false} className="absolute -right-1 size-10 select-none object-contain drop-shadow-[0_2px_2px_rgb(0_0_0/.3)]" />
    </div>
  )
}
