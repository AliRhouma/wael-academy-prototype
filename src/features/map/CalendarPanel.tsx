import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronLeft, ChevronRight, CirclePlay, Clock, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useData } from "@/stores/useData"
import { useAuth } from "@/stores/useAuth"
import type { Session } from "@/data/types"
import { matiereKey } from "@/data/matiere"
import { BASE, MONTHS, WEEKDAYS, WEEK_ORDER, dayLabel, parseDay, relativeDay, stateOf, v2VideoPath, weekStart } from "@/features/student-v2/lib"
import { addDays, dateKey, type SessionState } from "@/features/student/calendar/schedule"
import { towerOf } from "@/features/mobilegame/onboarding/flow"
import { TowerCrop, towerArt } from "@/features/mobilegame/onboarding/art3d"
import calendarIcon from "@/assets/hud/calendar.webp"
import { TabButton } from "./StudyPanel"
import { towerInfo } from "./townLayout"

/**
 * « الرزنامة » — the student's séances, two views behind one switch (« الشهر » · « النهار »):
 *
 * « الشهر » (it opens on it): the whole month, each day with its first séance written in « 19:30 Maths » and
 * « +1 » when there are more — tapping a day opens it in the day view.
 *
 * « النهار »: a phone calendar on a wide screen — the MONTH on the right (RTL reading starts there) and the
 * chosen DAY's séances on the left:
 *
 *  - the month: « شهر ديسمبر », its arrows and « اليوم »; a 7-column grid Monday (right) → Sunday; each day
 *    a cell with its number and one dot per séance (navy coming, grey over, coral on air, hollow coral put
 *    off — three at most, then « + »), so a day with two or three séances still reads at a glance; today
 *    ringed, the chosen day filled navy;
 *  - the day: « اليوم · الخميس 11 ديسمبر », then one card per séance — the matière's tower, its name, the
 *    hours, the teacher, its state, and the one thing to do with it: « ادخل للحصّة » on air, « شوف التسجيل »
 *    when the replay is up, « التفاصيل » before; a free day says so and offers the next séance.
 *
 * Opens on today. Séances of the student's year (the account's, else the town's). The game's window frame
 * (folder tab, coral ✕, cream sheet). Light-theme literals on painted art: navy #172e5b, cream #fbf3e4, deep
 * teal #0b2d3a, coral #e0584a, gold #ffe27a → #f5b301.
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

const DOT: Record<SessionState, string> = {
  prevue: "bg-[#172e5b]",
  "en-cours": "bg-[#e0584a]",
  terminee: "bg-[#172e5b]/25",
  reportee: "border-[1.5px] border-[#e0584a] bg-transparent",
}
// the month view's chips « 19:30 Maths », coloured by state (the reference's month)
const TONE: Record<SessionState, string> = {
  prevue: "bg-[#172e5b] text-white",
  "en-cours": "bg-[#e0584a] text-white",
  terminee: "bg-[#172e5b]/12 text-[#172e5b]/75",
  reportee: "bg-[#e0584a]/12 text-[#e0584a] line-through",
}
type View = "month" | "day"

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
  // two ways to read it: the whole month with its séances written in, or one day beside a month of dots
  const [view, setView] = useState<View>("month")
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

  // the weeks shown: from the Monday on or before the 1st to the Sunday on or after the last day
  const first = weekStart(month)
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const weeks = Math.ceil((last.getTime() - first.getTime()) / (7 * 86_400_000) + 1 / 7)
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(first, i))
  const prefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`
  const count = [...byDay.entries()].reduce((n, [k, l]) => n + (k.startsWith(prefix) ? l.length : 0), 0)
  const isThisMonth = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth()

  const step = (dir: 1 | -1) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + dir, 1))
  const pick = (key: string) => {
    setSelected(key)
    const d = parseDay(key)
    if (d.getMonth() !== month.getMonth() || d.getFullYear() !== month.getFullYear()) setMonth(new Date(d.getFullYear(), d.getMonth(), 1))
  }
  const dayList = byDay.get(selected) ?? []
  // a free day offers the next day that has a séance
  const nextDay = useMemo(() => [...byDay.keys()].filter((k) => k > selected).sort()[0], [byDay, selected])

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

        <div className="flex min-h-0 flex-1 gap-2.5 overflow-hidden rounded-[14px] rounded-tl-none border-2 border-[#172e5b] bg-[#fbf3e4] p-2.5 text-[#172e5b]">
          {/* ---- the month (right) ---- */}
          <div className="flex min-w-0 flex-[1.25] flex-col gap-1.5">
            <header className="flex shrink-0 items-center gap-2">
              <h2 className="flex-1 text-[calc(9.6px*var(--ts))] font-black">
                شهر {MONTHS[month.getMonth()]}
                {month.getFullYear() !== now.getFullYear() && <span className="font-bold text-[#586989]"> {month.getFullYear()}</span>}
              </h2>
              <div role="radiogroup" aria-label="العرض" className="flex rounded-full border-2 border-[#172e5b]/20 bg-white p-0.5">
                {(["month", "day"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={view === v}
                    data-uisfx="toggle-on"
                    onClick={() => setView(v)}
                    className={cn(
                      "h-8 rounded-full px-3 text-[calc(7.4px*var(--ts))] font-black transition-colors",
                      view === v ? "bg-[#172e5b] text-white" : "text-[#586989] hover:text-[#172e5b]",
                    )}
                  >
                    {v === "month" ? "الشهر" : "النهار"}
                  </button>
                ))}
              </div>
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
                  disabled={isThisMonth && selected === today}
                  onClick={() => pick(today)}
                  className="h-9 rounded-full border-2 border-[#172e5b]/20 bg-white px-3.5 text-[calc(7.6px*var(--ts))] font-black transition-transform active:scale-95 disabled:opacity-45"
                >
                  اليوم
                </button>
              </div>
            </header>

            <div className="grid shrink-0 grid-cols-7 gap-1">
              {WEEK_ORDER.map((wd) => (
                <p key={wd} className="text-center text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">
                  {WEEKDAYS[wd].replace(/^ال/, "")}
                </p>
              ))}
            </div>
            <div className="grid min-h-0 flex-1 grid-cols-7 gap-1" style={{ gridTemplateRows: `repeat(${weeks}, minmax(0, 1fr))` }}>
              {cells.map((d) => {
                const key = dateKey(d)
                const inMonth = d.getMonth() === month.getMonth()
                const list = byDay.get(key) ?? []
                const isToday = key === today
                const isSel = key === selected
                return (
                  <button
                    key={key}
                    type="button"
                    data-uisfx="select"
                    onClick={() => {
                      pick(key)
                      // in the month, a day opens itself
                      if (view === "month") setView("day")
                    }}
                    aria-pressed={view === "day" && isSel}
                    aria-label={`${dayLabel(key)}${list.length ? ` — ${list.length} حصص` : ""}`}
                    className={cn(
                      "flex min-h-0 flex-col rounded-[10px] border-2 transition-colors",
                      view === "day" ? "items-center justify-center gap-1" : "justify-between overflow-hidden p-1",
                      view === "day" && isSel
                        ? "border-[#172e5b] bg-[#172e5b]"
                        : view === "month" && isToday
                          ? "border-[#172e5b] bg-[#172e5b]/[.07]"
                          : list.length
                            ? "border-[#172e5b]/10 bg-white hover:border-[#0491a5]"
                            : "border-transparent hover:bg-white/60",
                      !inMonth && !(view === "day" && isSel) && "opacity-40",
                    )}
                  >
                    {view === "day" ? (
                      <>
                        <span
                          className={cn(
                            "grid size-6 place-items-center rounded-full text-[calc(7.4px*var(--ts))] font-black tabular-nums",
                            isSel ? "text-white" : isToday ? "ring-2 ring-[#172e5b]" : key < today ? "text-[#586989]/70" : "",
                          )}
                        >
                          {d.getDate()}
                        </span>
                        <span className="flex h-2 items-center gap-[3px]">
                          {list.slice(0, 3).map((s) => (
                            <span key={s.id} className={cn("size-1.5 rounded-full", isSel && st(s) !== "reportee" ? "bg-white" : DOT[st(s)], isSel && st(s) === "terminee" && "bg-white/45")} />
                          ))}
                          {list.length > 3 && <span className={cn("text-[9px] font-black leading-none", isSel ? "text-white" : "text-[#172e5b]")}>+</span>}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="flex justify-start">
                          <span
                            className={cn(
                              "grid h-5 min-w-5 place-items-center rounded-full px-1 text-[calc(6.8px*var(--ts))] font-black tabular-nums",
                              isToday ? "bg-[#172e5b] text-white" : key < today ? "text-[#586989]/70" : "",
                            )}
                          >
                            {d.getDate()}
                          </span>
                        </span>
                        {/* the first séance written in; more than one → « +1 » (the day view lists them all) */}
                        {list.length > 0 && (
                          <span dir="ltr" className="flex items-center gap-0.5">
                            <span className={cn("flex min-w-0 flex-1 items-center gap-1 truncate rounded-[6px] px-1.5 text-left text-[calc(6.2px*var(--ts))] font-black leading-[1.6]", TONE[st(list[0])])}>
                              <span className="tabular-nums">{list[0].startTime}</span>
                              <span dir="auto" className="truncate">{label(list[0])}</span>
                            </span>
                            {list.length > 1 && <span className="shrink-0 rounded-[6px] bg-[#0491a5] px-1 text-[calc(6.2px*var(--ts))] font-black leading-[1.6] text-white">+{list.length - 1}</span>}
                          </span>
                        )}
                      </>
                    )}
                  </button>
                )
              })}
            </div>
            <p className="flex shrink-0 items-center gap-3 text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">
              <span className="font-black text-[#172e5b]">{count === 0 ? `ما فمّا حتّى حصّة في ${MONTHS[month.getMonth()]}` : `${count} حصّة في ${MONTHS[month.getMonth()]}`}</span>
              <span className="inline-flex items-center gap-1">
                <span aria-hidden className={cn("size-2 rounded-full", DOT.reportee)} /> تأجّلت / تلغات
              </span>
            </p>
          </div>

          {/* ---- the chosen day (left) — the day view ---- */}
          {view === "day" && (
            <aside className="flex min-w-0 flex-1 flex-col gap-1.5 rounded-[12px] bg-white/70 p-2">
              <p className="shrink-0 text-[calc(8.6px*var(--ts))] font-black">
                {/* « اليوم · الجمعة 11 ديسمبر » near today, else just the date */}
                {["اليوم", "غدوة", "البارح"].includes(relativeDay(selected, now)) ? (
                  <>
                    {relativeDay(selected, now)}
                    <span className="font-bold text-[#586989]"> · {dayLabel(selected)}</span>
                  </>
                ) : (
                  dayLabel(selected)
                )}
              </p>
              <p className="shrink-0 text-[calc(7px*var(--ts))] font-bold text-[#586989]">
                {dayList.length === 0 ? "ما فمّا حتّى حصّة" : dayList.length === 1 ? "حصّة وحدة" : `${dayList.length} حصص`}
              </p>
              <ol className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
                {dayList.map((s) => {
                  const state = st(s)
                  const key = keyOf(s)
                  return (
                    <li key={s.id} className={cn("flex items-center gap-2 rounded-[12px] border-2 bg-white p-1.5", state === "en-cours" ? "border-[#e0584a]" : "border-[#172e5b]/12")}>
                      <span className="grid h-11 w-10 shrink-0 place-items-center rounded-[8px] bg-[linear-gradient(#cfeef5,#f3fbf0)]">
                        {key ? <TowerCrop src={towerArt(key)} className="h-10 w-8" /> : <Clock className="size-5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span dir="auto" className={cn("truncate text-[calc(8.2px*var(--ts))] font-black", state === "reportee" && "line-through decoration-[#e0584a]")}>
                            {label(s)}
                          </span>
                          <span className={cn("shrink-0 rounded-full px-1.5 text-[calc(6.2px*var(--ts))] font-black leading-[1.6]", CHIP[state].cls)}>{CHIP[state].text}</span>
                        </span>
                        <span className="block truncate text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">
                          <bdi dir="ltr">
                            {s.startTime} – {s.endTime}
                          </bdi>
                          {teacherOf(s) && ` · ${teacherOf(s)}`}
                        </span>
                      </span>
                      <Action
                        state={state}
                        hasReplay={!!s.recordingUrl}
                        onLive={() => {
                          sfx("connect")
                          navigate(`${BASE}/seance/${s.id}`)
                        }}
                        onReplay={() => {
                          sfx("play")
                          navigate(v2VideoPath(s.id, { subjectId: s.subjectIds[0] }))
                        }}
                        onDetails={() => {
                          sfx("forward")
                          navigate(`${BASE}/seance/${s.id}`)
                        }}
                      />
                    </li>
                  )
                })}
                {dayList.length === 0 && (
                  <li className="grid place-items-center gap-2 rounded-[12px] border-2 border-dashed border-[#172e5b]/20 px-3 py-5 text-center">
                    <span className="text-[calc(7.6px*var(--ts))] font-bold text-[#586989]">نهار فاضي — ما عندك حتّى حصّة.</span>
                    {nextDay && (
                      <button
                        type="button"
                        data-uisfx="forward"
                        onClick={() => pick(nextDay)}
                        className="h-9 rounded-full border-2 border-[#172e5b] bg-white px-3 text-[calc(7.2px*var(--ts))] font-black transition-transform active:scale-95"
                      >
                        أقرب حصّة: {relativeDay(nextDay, now)}
                      </button>
                    )}
                  </li>
                )}
              </ol>
            </aside>
          )}
        </div>
      </section>
    </div>
  )
}

const navBtn = "grid size-9 place-items-center rounded-full border-2 border-[#172e5b]/20 bg-white transition-transform active:scale-95"

/** The one thing to do with a séance, by its state. */
function Action({ state, hasReplay, onLive, onReplay, onDetails }: { state: SessionState; hasReplay: boolean; onLive: () => void; onReplay: () => void; onDetails: () => void }) {
  const base = "inline-flex h-9 shrink-0 items-center gap-1 rounded-[10px] border-2 border-[#172e5b] px-2.5 text-[calc(7px*var(--ts))] font-black transition-transform active:scale-95"
  if (state === "en-cours")
    return (
      <button type="button" onClick={onLive} className={cn(base, "bg-[#e0584a] text-white")}>
        ادخل للحصّة
      </button>
    )
  if (state === "terminee")
    return hasReplay ? (
      <button type="button" onClick={onReplay} className={cn(base, "bg-[linear-gradient(#ffe27a,#f5b301_60%)] text-[#172e5b]")}>
        <CirclePlay className="size-4" strokeWidth={2.6} /> التسجيل
      </button>
    ) : (
      <span className="shrink-0 text-[calc(6.6px*var(--ts))] font-bold text-[#586989]">التسجيل قريباً</span>
    )
  if (state === "reportee") return null
  return (
    <button type="button" onClick={onDetails} className={cn(base, "bg-white text-[#172e5b]")}>
      التفاصيل
    </button>
  )
}
