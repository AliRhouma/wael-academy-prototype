import { useState } from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import createArt from "@/assets/room/create.webp"
import joinArt from "@/assets/room/join.webp"
import { coral, gold, lime } from "./ui"
import { FRIEND, OPEN_ROOMS, useRoom } from "./roomStore"

/**
 * The popup of the town's « نقراو مع بعضنا » button: make a room, or enter a friend's with its code. Two doors,
 * nothing else to decide; a friend's open room is one tap away under them.
 */
export function RoomLobby({ myName, onEnter, onClose }: { myName: string; onEnter: () => void; onClose: () => void }) {
  const { createRoom, join } = useRoom.getState()
  const [name, setName] = useState(`روم ${myName}`)
  const [code, setCode] = useState("")
  const [wrong, setWrong] = useState(0)

  const enter = (c: string) => {
    if (join(c)) return onEnter()
    sfx("blocked")
    setWrong((n) => n + 1)
  }

  return (
    <div className="absolute inset-0 z-50 [container-type:size]">
    <div className="absolute inset-0 grid grid-rows-[minmax(0,1fr)] place-items-center px-[calc(var(--gs-left)+12px)] pb-[calc(var(--gs-bottom)+6px)] pt-[calc(var(--gs-top)+6px)]" dir="rtl" lang="ar">
      <button type="button" aria-label="سكّر" data-uisfx="close" onClick={onClose} className="absolute inset-0 cursor-default bg-[#041e24]/45 motion-safe:animate-in motion-safe:fade-in-0" />
      <section role="dialog" aria-modal aria-labelledby="room-lobby" className="relative flex max-h-full w-full max-w-[690px] flex-col rounded-[20px] border-2 border-[#172e5b] bg-[#0b2d3a] p-2.5 motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:fade-in-0 motion-safe:duration-200">
        <div dir="ltr" className="flex items-center justify-between pb-2 pl-2">
          <h2 id="room-lobby" dir="rtl" className="text-[calc(11px*var(--ts))] font-black text-white">
            نقراو مع بعضنا
          </h2>
          <button type="button" data-uisfx="close" aria-label="سكّر" onClick={onClose} className={cn(coral, "grid size-11 place-items-center")}>
            <X className="size-5" strokeWidth={3.5} />
          </button>
        </div>

        <div className="grid min-h-0 grid-cols-2 gap-2.5 overflow-y-auto">
          <form
            className="flex flex-col items-center rounded-[14px] bg-[#fbf3e4] p-3 text-center"
            onSubmit={(e) => {
              e.preventDefault()
              createRoom(name.trim() || `روم ${myName}`)
              onEnter()
            }}
          >
            <div className="flex flex-col items-center [@container(max-height:400px)]:flex-row [@container(max-height:400px)]:gap-2">
              <img src={createArt} alt="" className="size-[68px] [@container(max-height:400px)]:size-10" />
              <label htmlFor="room-name" className="mt-1 text-[calc(9px*var(--ts))] font-black text-[#172e5b]">
              اصنع روم جديدة
            </label>
            </div>
            <input
              id="room-name"
              dir="auto"
              value={name}
              maxLength={28}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 h-11 w-full rounded-[10px] border-2 border-[#172e5b]/25 bg-white px-3 text-center text-[calc(8px*var(--ts))] font-bold text-[#172e5b] outline-none focus:border-[#0491a5]"
            />
            <button type="submit" className={cn(lime, "mt-2 h-12 w-full text-[calc(9px*var(--ts))]")}>
              اصنع الروم
            </button>
          </form>

          <form
            className="flex flex-col items-center rounded-[14px] bg-[#fbf3e4] p-3 text-center"
            onSubmit={(e) => {
              e.preventDefault()
              enter(code)
            }}
          >
            <div className="flex flex-col items-center [@container(max-height:400px)]:flex-row [@container(max-height:400px)]:gap-2">
              <img src={joinArt} alt="" className="size-[68px] [@container(max-height:400px)]:size-10" />
              <label htmlFor="room-code" className="mt-1 text-[calc(9px*var(--ts))] font-black text-[#172e5b]">
              ادخل لروم صاحبك
            </label>
            </div>
            <input
              id="room-code"
              key={wrong}
              dir="ltr"
              value={code}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="الكود"
              aria-invalid={wrong > 0}
              aria-describedby="room-code-msg"
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5))}
              className={cn(
                "mt-2 h-11 w-full rounded-[10px] border-2 bg-white text-center text-[calc(10px*var(--ts))] font-black text-[#172e5b] outline-none placeholder:font-bold placeholder:text-[#586989]/70 focus:border-[#0491a5]",
                code && "tracking-[.35em]",
                wrong ? "room-shake border-[#e0584a]" : "border-[#172e5b]/25",
              )}
            />
            <button type="submit" disabled={code.length < 5} className={cn(gold, "mt-2 h-12 w-full text-[calc(9px*var(--ts))]")}>
              ادخل للروم
            </button>
            <p id="room-code-msg" role="status" className={cn("text-[calc(7px*var(--ts))] font-bold text-[#b53a2d]", wrong && "mt-1.5")}>
              {wrong > 0 && "ما لقيناش روم بالكود هذا. ثبّت فيه مع صاحبك."}
            </p>
          </form>
        </div>

        {/* a friend's room that is open right now: no code to type */}
        <ul className="mt-2.5 grid grid-cols-2 gap-2.5">
          {OPEN_ROOMS.map((r) => {
            const f = FRIEND.get(r.host)!
            return (
              <li key={r.code}>
                <button type="button" onClick={() => enter(r.code)} className="flex w-full items-center gap-2 rounded-[12px] bg-white/10 p-1.5 pe-3 text-start transition-transform active:scale-[.98]">
                  <img src={f.art} alt="" className="size-10 rounded-[9px]" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[calc(7.8px*var(--ts))] font-black text-white">{r.name}</span>
                    <span className="block truncate text-[calc(6.8px*var(--ts))] font-bold text-white/75">
                      {f.name} {f.f ? "تستنّى" : "يستنّى"} فيك · <bdi dir="ltr">{r.code}</bdi>
                    </span>
                  </span>
                  <span className="text-[calc(7.8px*var(--ts))] font-black text-[#ffe27a]">ادخل</span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
    </div>
  )
}
