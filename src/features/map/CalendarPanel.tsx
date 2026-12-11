import { useEffect, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useData } from "@/stores/useData"
import { useAuth } from "@/stores/useAuth"
import type { Session } from "@/data/types"
import { matiereKey } from "@/data/matiere"
import { MONTHS, WEEKDAYS, WEEK_ORDER, stateOf, weekStart } from "@/features/student-v2/lib"
import { addDays, dateKey, type SessionState } from "@/features/student/calendar/schedule"
import { towerOf } from "@/features/mobilegame/onboarding/flow"
import calendarIcon from "@/assets/hud/calendar.webp"
import { TabButton } from "./StudyPanel"
import { towerInfo } from "./townLayout"

/**
 * « الرزنامة » — the student's séances for the month, as the user's reference: « شهر ديسمبر », the month
 * arrows and « اليوم »; a 7-column grid from Monday (on the right, RTL) to Sunday, one rounded cell per day,
 * its number at the top corner and each séance as a chip « 19:30 Maths » — navy when it's coming, grey when
 * it's over, red when it's on air, struck in coral when it was put off; today's cell ringed in navy with its
 * number in a navy disc; the other months' days faded; the count and the legend under it.
 *
 * The window is the game's (the profile's frame: folder tab, coral ✕, cream sheet). A tap on a séance tells
 * its matière, time and teacher. Séances: those of the student's year (the account's, else the town's).
 * Light-theme literals on painted art: navy #172e5b, cream #fbf3e4, deep teal #0b2d3a, coral #e0584a.
 */

// the matière as the reference writes it on a chip: short, French for the sciences and languages, Arabic for Arabic
const SHORT: Record<string, string> = {
  maths: "Maths",
  physique: "Physique",
  svt: "SVT",
  francais: "Français",
  anglais: "Anglais",
  informatique: "Info",
  technologie: "Technique",
  philo: "فلسفة",
  arabe: "عربية",
}

const tone: Record<SessionState, string> = {
  prevue: "bg-[#172e5b] text-white",
  "en-cours": "bg-[#e0584a] text-white",
  terminee: "bg-[#172e5b]/12 text-[#172e5b]/75",
  reportee: "bg-[#e0584a]/12 text-[#e0584a] line-through",
}

export function CalendarPanel({ yearId, onSay, onClose }: { yearId: string; onSay: (text: string) => void; onClose: () => void }) {
  const user = useAuth((s) => s.currentUser)
  const sessions = useData((s) => s.sessions)
  const subjects = useData((s) => s.subjects)
  const teachers = useData((s) => s.teachers)
  const year = user?.yearIds?.[0] ?? yearId

  // the clock, a minute at a time — the states (coming / on air / over) read it
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(t)
  }, [])
  const today = dateKey(now)
  const [month, setMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1))

  const byDay = useMemo(() => {
    const map = new Map<string, Session[]>()
    for (const s of sessions) {
      if (!s.yearIds.includes(year)) continue
      const list = map.get(s.date)
      if (list) list.push(s)
      else map.set(s.date, [s])
    }
    for (const list of map.values()) list.sort((a, z) => a.startTime.localeCompare(z.startTime))
    return map
  }, [sessions, year])

  const subjectName = useMemo(() => new Map(subjects.map((s) => [s.id, s.name])), [subjects])
  const label = (s: Session) => {
    const name = subjectName.get(s.subjectIds[0]) ?? ""
    const key = towerOf(matiereKey(name))
    return key ? (SHORT[key] ?? towerInfo(key).ar) : name.replace(/^.*-\s*/, "")
  }

  // the weeks shown: from the Monday on or before the 1st to the Sunday on or after the last day
  const first = weekStart(month)
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const weeks = Math.ceil((last.getTime() - first.getTime()) / (7 * 86_400_000) + 1 / 7)
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(first, i))
  const prefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`
  const count = [...byDay.entries()].reduce((n, [k, l]) => n + (k.startsWith(prefix) ? l.length : 0), 0)
  const isThisMonth = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth()

  const step = (dir: 1 | -1) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + dir, 1))
  const open = (s: Session) => {
    const t = teachers.find((x) => x.id === s.teacherId)
    const who = t ? ` · ${t.civility === "f" ? "مدام" : "مسيو"} ${t.name.split(" ")[0]}` : ""
    const st = stateOf(s, now, null)
    onSay(`${label(s)} · ${s.startTime}–${s.endTime}${who}${st === "terminee" ? " · انتهت" : st === "reportee" ? " · تأجّلت" : ""}`)
  }

  return (
    <div className="absolute inset-0 z-50 grid place-items-center" dir="ltr" style={{ padding: "calc(var(--gs-top) + 8px) calc(var(--gs-right) + 16px) calc(var(--gs-bottom) + 8px) calc(var(--gs-left) + 16px)" }}>
      <button type="button" aria-label="سكّر" data-uisfx="close" onClick={onClose} className="absolute inset-0 cursor-default bg-[#041e24]/45 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200" />
      <section
        dir="rtl"
        lang="ar"
        aria-label="الرزنامة"
        className="relative flex h-full max-h-[410px] w-full max-w-[780px] flex-col rounded-[20px] border-2 border-[#172e5b] bg-[#0b2d3a] p-2 shadow-[0_14px_40px_rgb(0_0_0/.45)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-200"
      >
        {/* the folder tab from the LEFT, the ✕ at the top RIGHT */}
        <div dir="ltr" className="flex items-end gap-1.5 px-1">
          <TabButton on icon={calendarIcon} label="الرزنامة" onClick={() => {}} />
          <button
            type="button"
            onClick={onClose}
            data-uisfx="close"
            aria-label="سكّر"
            className="ml-auto mb-1.5 grid size-10 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-[linear-gradient(#ff8a7a,#e0584a_60%)] text-white shadow-[inset_0_3px_0_rgb(255_255_255/.45)] transition-transform active:scale-95"
            // #ff8a7a → #e0584a — the brand coral, the city-builder's red close button
          >
            <X className="size-6" strokeWidth={3.4} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden rounded-[14px] rounded-tl-none border-2 border-[#172e5b] bg-[#fbf3e4] p-2.5 text-[#172e5b]">
          {/* the month, its arrows and « اليوم » — the arrows sit on the LEFT, as the reference */}
          <header className="flex shrink-0 items-center gap-2">
            <h2 className="flex-1 text-[calc(9.6px*var(--ts))] font-black">
              شهر {MONTHS[month.getMonth()]}
              {month.getFullYear() !== now.getFullYear() && <span className="font-bold text-[#586989]"> {month.getFullYear()}</span>}
            </h2>
            <div dir="ltr" className="flex items-center gap-1.5">
              <button type="button" data-uisfx="swipe" aria-label="الشهر اللي فات" onClick={() => step(-1)} className={navBtn}>
                <ChevronLeft className="size-5" strokeWidth={2.6} />
              </button>
              <button type="button" data-uisfx="swipe" aria-label="الشهر الجاي" onClick={() => step(1)} className={navBtn}>
                <ChevronRight className="size-5" strokeWidth={2.6} />
              </button>
              <button
                type="button"
                data-uisfx="back"
                disabled={isThisMonth}
                onClick={() => setMonth(new Date(now.getFullYear(), now.getMonth(), 1))}
                className="h-9 rounded-full border-2 border-[#172e5b]/20 bg-white px-3.5 text-[calc(7.6px*var(--ts))] font-black transition-transform active:scale-95 disabled:opacity-45"
              >
                اليوم
              </button>
            </div>
          </header>

          {/* Monday → Sunday, right to left */}
          <div className="grid shrink-0 grid-cols-7 gap-1.5">
            {WEEK_ORDER.map((wd) => (
              <p key={wd} className="text-center text-[calc(7px*var(--ts))] font-bold text-[#586989]">
                {WEEKDAYS[wd].replace(/^ال/, "")}
              </p>
            ))}
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-7 gap-1.5" style={{ gridTemplateRows: `repeat(${weeks}, minmax(0, 1fr))` }}>
            {cells.map((d) => {
              const key = dateKey(d)
              const inMonth = d.getMonth() === month.getMonth()
              const list = byDay.get(key) ?? []
              const isToday = key === today
              return (
                <div
                  key={key}
                  className={cn(
                    "flex min-h-0 flex-col justify-between overflow-hidden rounded-[10px] border-2 p-1",
                    isToday ? "border-[#172e5b] bg-[#172e5b]/[.07]" : list.length ? "border-[#172e5b]/10 bg-white" : "border-transparent",
                    !inMonth && "opacity-40",
                  )}
                >
                  <span className="flex justify-start">
                    <span
                      className={cn(
                        "grid h-5 min-w-5 place-items-center rounded-full px-1 text-[calc(6.8px*var(--ts))] font-black tabular-nums",
                        isToday ? "bg-[#172e5b] text-white" : key < today ? "text-[#586989]/70" : "text-[#172e5b]",
                      )}
                    >
                      {d.getDate()}
                    </span>
                  </span>
                  <span className="flex flex-col gap-0.5">
                    {list.slice(0, 2).map((s) => {
                      const st = stateOf(s, now, null)
                      return (
                        <button
                          key={s.id}
                          type="button"
                          dir="ltr"
                          data-uisfx="select"
                          onClick={() => open(s)}
                          className={cn("flex items-center gap-1 truncate rounded-[6px] px-1.5 text-left text-[calc(6.4px*var(--ts))] font-black leading-[1.55] transition-transform active:scale-95", tone[st])}
                        >
                          {st === "en-cours" && <span className="size-1.5 shrink-0 rounded-full bg-white" />}
                          <span className="tabular-nums">{s.startTime}</span>
                          <span dir="auto" className="truncate">{label(s)}</span>
                        </button>
                      )
                    })}
                  </span>
                </div>
              )
            })}
          </div>

          {/* the count, then the legend */}
          <p className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">
            <span className="font-black text-[#172e5b]">{count === 0 ? `ما فمّا حتّى حصّة في ${MONTHS[month.getMonth()]}` : `${count} حصّة في ${MONTHS[month.getMonth()]}`}</span>
            <Dot className="bg-[#e0584a]" /> مباشر
            <Dot className="bg-[#172e5b]" /> جاية
            <Dot className="bg-[#172e5b]/25" /> انتهت
            <Dot className="bg-[#e0584a]/40" /> تأجّلت / تلغات
          </p>
        </div>
      </section>
    </div>
  )
}

const navBtn = "grid size-9 place-items-center rounded-full border-2 border-[#172e5b]/20 bg-white transition-transform active:scale-95"

function Dot({ className }: { className: string }) {
  return <span aria-hidden className={cn("-me-1.5 size-2 rounded-full", className)} />
}
