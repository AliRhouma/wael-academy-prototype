import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useData } from "@/stores/useData"
import { useAuth } from "@/stores/useAuth"
import type { Session } from "@/data/types"
import { matiereKey } from "@/data/matiere"
import { BASE, MONTHS, WEEKDAYS, dayLabel, parseDay, stateOf, v2VideoPath, weekStart } from "@/features/student-v2/lib"
import { addDays, dateKey, type SessionState } from "@/features/student/calendar/schedule"
import { towerOf } from "@/features/mobilegame/onboarding/flow"
import { TowerCrop, towerArt } from "@/features/mobilegame/onboarding/art3d"
import calendarIcon from "@/assets/hud/calendar.webp"
import { TabButton } from "./StudyPanel"
import { towerInfo } from "./townLayout"

/**
 * « الرزنامة » — the student's whole WEEK on one screen (user decision, 2026-12-12): « هالأسبوع · 7 – 13
 * ديسمبر », the week arrows on the left, then seven columns, Monday on the right → Sunday — each its weekday
 * and date (today « اليوم » in a navy disc, its column ringed) and under it every séance of the day as a small
 * tile: the matière's tower, the start time, the matière, and a chip when it matters (« مباشر الآن », « تأجّلت »,
 * « التسجيل »). Coming = navy outline, on air = coral, over = faded, put off = struck coral. A tap opens the
 * replay when it's up, else the séance's page; an empty day shows « — ». The week's count under it.
 *
 * Opens on this week. Séances of the student's year (the account's, else the town's). The game's window frame
 * (folder tab, coral ✕, cream sheet). Light-theme literals on painted art: navy #172e5b, cream #fbf3e4, deep
 * teal #0b2d3a, coral #e0584a.
 */

// the matière as the reference names it: short, French for the sciences and languages, Arabic for Arabic
const SHORT: Record<string, string> = {
  maths: "Maths",
  physique: "Physique",
  svt: "SVT",
  francais: "Français",
  anglais: "Anglais",
  informatique: "Informatique",
  technologie: "Technique",
  philo: "فلسفة",
  arabe: "عربية",
}

// a séance's tile in the week, by its state: coming navy-outlined, on air coral, over faded, put off struck
const CARD: Record<SessionState, string> = {
  prevue: "border-[#172e5b] bg-white text-[#172e5b]",
  "en-cours": "border-[#e0584a] bg-[#fdecea] text-[#172e5b]",
  terminee: "border-[#172e5b]/10 bg-white/70 text-[#586989]",
  reportee: "border-[#e0584a]/40 bg-white/70 text-[#e0584a]",
}
// #fdecea — the coral at 10 % on white

const CHIP: Record<SessionState, { text: string; cls: string }> = {
  prevue: { text: "جاية", cls: "bg-[#172e5b] text-white" },
  "en-cours": { text: "مباشر الآن", cls: "bg-[#e0584a] text-white" },
  terminee: { text: "انتهت", cls: "bg-[#172e5b]/10 text-[#586989]" },
  reportee: { text: "تأجّلت", cls: "bg-[#e0584a]/12 text-[#e0584a]" },
}

export function CalendarPanel({ yearId, onClose }: { yearId: string; onSay?: (text: string) => void; onClose: () => void }) {
  const user = useAuth((s) => s.currentUser)
  const sessions = useData((s) => s.sessions)
  const subjects = useData((s) => s.subjects)
  const teachers = useData((s) => s.teachers)
  const navigate = useNavigate()
  const year = user?.yearIds?.[0] ?? yearId

  // the clock, a minute at a time — the states (coming / on air / over) read it
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(t)
  }, [])
  const today = dateKey(now)
  const [selected, setSelected] = useState(today)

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
  const keyOf = (s: Session) => towerOf(matiereKey(subjectName.get(s.subjectIds[0]) ?? ""))
  const label = (s: Session) => {
    const key = keyOf(s)
    return key ? (SHORT[key] ?? towerInfo(key).ar) : (subjectName.get(s.subjectIds[0]) ?? "").replace(/^.*-\s*/, "")
  }
  const teacherOf = (s: Session) => {
    const t = teachers.find((x) => x.id === s.teacherId)
    return t ? `${t.civility === "f" ? "مدام" : "مسيو"} ${t.name.split(" ")[0]}` : ""
  }
  const st = (s: Session): SessionState => (s.postponed ? "reportee" : stateOf(s, now, null))

  // the week of the chosen day, Monday → Sunday (right → left)
  const monday = weekStart(parseDay(selected))
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const sunday = days[6]
  const weekTitle =
    monday.getMonth() === sunday.getMonth()
      ? `${monday.getDate()} – ${sunday.getDate()} ${MONTHS[monday.getMonth()]}`
      : `${monday.getDate()} ${MONTHS[monday.getMonth()]} – ${sunday.getDate()} ${MONTHS[sunday.getMonth()]}`
  const thisWeek = dateKey(weekStart(now)) === dateKey(monday)
  const weekCount = days.reduce((n, d) => n + (byDay.get(dateKey(d))?.length ?? 0), 0)

  const step = (dir: 1 | -1) => setSelected(dateKey(addDays(parseDay(selected), dir * 7)))

  return (
    <div className="absolute inset-0 z-50 grid place-items-center" dir="ltr" style={{ padding: "calc(var(--gs-top) + 8px) calc(var(--gs-right) + 16px) calc(var(--gs-bottom) + 8px) calc(var(--gs-left) + 16px)" }}>
      <button type="button" aria-label="سكّر" data-uisfx="close" onClick={onClose} className="absolute inset-0 cursor-default bg-[#041e24]/45 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200" />
      <section
        dir="rtl"
        lang="ar"
        aria-label="الرزنامة"
        className="relative flex h-full max-h-[410px] w-full max-w-[800px] flex-col rounded-[20px] border-2 border-[#172e5b] bg-[#0b2d3a] p-2 shadow-[0_14px_40px_rgb(0_0_0/.45)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-200"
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

        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden rounded-[14px] rounded-tl-none border-2 border-[#172e5b] bg-[#fbf3e4] p-2.5 text-[#172e5b]">
          {/* the week: its dates, the arrows on the LEFT */}
          <header className="flex shrink-0 items-center gap-2">
            <h2 className="flex-1 text-[calc(9.4px*var(--ts))] font-black">
              {thisWeek ? "هالأسبوع" : "الأسبوع"} <span className="font-bold text-[#586989]">· {weekTitle}</span>
            </h2>
            <div dir="ltr" className="flex items-center gap-1.5">
              <button type="button" data-uisfx="swipe" aria-label="الأسبوع اللي فات" onClick={() => step(-1)} className={navBtn}>
                <ChevronLeft className="size-5" strokeWidth={2.6} />
              </button>
              <button type="button" data-uisfx="swipe" aria-label="الأسبوع الجاي" onClick={() => step(1)} className={navBtn}>
                <ChevronRight className="size-5" strokeWidth={2.6} />
              </button>
            </div>
          </header>

          {/* the whole week at once: seven columns, Monday on the right — each day's header, then its séances */}
          <div className="grid min-h-0 flex-1 grid-cols-7 gap-1.5">
            {days.map((d) => {
              const key = dateKey(d)
              const list = byDay.get(key) ?? []
              const isToday = key === today
              const past = key < today
              return (
                <section
                  key={key}
                  aria-label={`${dayLabel(key)}${list.length ? ` — ${list.length} حصص` : ""}`}
                  className={cn("flex min-h-0 flex-col gap-1 rounded-[12px] p-1", isToday ? "bg-[#172e5b]/[.08] ring-2 ring-[#172e5b]" : "bg-white/55")}
                >
                  <header className="flex shrink-0 flex-col items-center leading-tight">
                    <span className={cn("text-[calc(6.6px*var(--ts))] font-bold", isToday ? "text-[#172e5b]" : "text-[#586989]")}>
                      {isToday ? "اليوم" : WEEKDAYS[d.getDay()].replace(/^ال/, "")}
                    </span>
                    <span
                      className={cn(
                        "grid size-7 place-items-center rounded-full text-[calc(9.4px*var(--ts))] font-black tabular-nums",
                        isToday ? "bg-[#172e5b] text-white" : past ? "text-[#586989]/60" : "",
                      )}
                    >
                      {d.getDate()}
                    </span>
                  </header>
                  <ol className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain [scrollbar-width:none]">
                    {list.map((s) => {
                      const state = st(s)
                      const key2 = keyOf(s)
                      const go = () => {
                        if (state === "terminee" && s.recordingUrl) {
                          sfx("play")
                          navigate(v2VideoPath(s.id, { subjectId: s.subjectIds[0] }))
                        } else {
                          sfx(state === "en-cours" ? "connect" : "forward")
                          navigate(`${BASE}/seance/${s.id}`)
                        }
                      }
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            onClick={go}
                            title={`${label(s)} · ${s.startTime}–${s.endTime}${teacherOf(s) ? ` · ${teacherOf(s)}` : ""}`}
                            className={cn(
                              "flex w-full flex-col items-center gap-0.5 rounded-[10px] border-2 px-1 py-0.5 text-center transition-transform active:scale-95",
                              CARD[state],
                            )}
                          >
                            {/* the tower and the time side by side — three séances fit a column */}
                            <span className="flex items-center justify-center gap-1">
                              {key2 && <TowerCrop src={towerArt(key2)} className={cn("h-6 w-5 shrink-0", state === "terminee" && "opacity-60 grayscale-[.4]")} />}
                              <span className="text-[calc(7.6px*var(--ts))] font-black leading-none tabular-nums">{s.startTime}</span>
                            </span>
                            {/* the matière, the state as a sign beside it (not words): a pulsing red dot = on air, a gold play
                                = the replay is up */}
                            <span className="flex w-full items-center justify-center gap-1">
                              {state === "en-cours" && (
                                <span role="img" aria-label="مباشر الآن" className="grid size-3.5 shrink-0 place-items-center rounded-full bg-[#e0584a]">
                                  <span className="size-1.5 rounded-full bg-white motion-safe:animate-pulse" />
                                </span>
                              )}
                              {state === "terminee" && s.recordingUrl && (
                                <span role="img" aria-label="التسجيل" className="grid size-3.5 shrink-0 place-items-center rounded-full bg-[linear-gradient(#ffe27a,#f5b301)] text-[#172e5b]">
                                  <Play className="size-2 translate-x-[0.5px]" strokeWidth={3} fill="currentColor" />
                                </span>
                              )}
                              <span dir="auto" className={cn("min-w-0 truncate text-[calc(6.8px*var(--ts))] font-black leading-tight", state === "reportee" && "line-through")}>
                                {label(s)}
                              </span>
                            </span>
                            {state === "reportee" && (
                              <span className={cn("rounded-full px-1.5 text-[calc(5.8px*var(--ts))] font-black leading-[1.6]", CHIP.reportee.cls)}>{CHIP.reportee.text}</span>
                            )}
                          </button>
                        </li>
                      )
                    })}
                    {list.length === 0 && <li className="grid flex-1 place-items-center text-[calc(8px*var(--ts))] font-black text-[#586989]/35">—</li>}
                  </ol>
                </section>
              )
            })}
          </div>
          <p className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-0.5 text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">
            <span className="font-black text-[#172e5b]">{weekCount === 0 ? "ما فمّا حتّى حصّة الأسبوع هذا" : `${weekCount} حصص الأسبوع هذا`}</span>
            {/* the signs, once */}
            <span className="inline-flex items-center gap-1">
              <span className="grid size-3.5 place-items-center rounded-full bg-[#e0584a]">
                <span className="size-1 rounded-full bg-white" />
              </span>
              مباشر
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="grid size-3.5 place-items-center rounded-full bg-[linear-gradient(#ffe27a,#f5b301)] text-[#172e5b]">
                <Play className="size-2" strokeWidth={3} fill="currentColor" />
              </span>
              فيه تسجيل
            </span>
          </p>
        </div>
      </section>
    </div>
  )
}

const navBtn = "grid size-9 place-items-center rounded-full border-2 border-[#172e5b]/20 bg-white transition-transform active:scale-95"
