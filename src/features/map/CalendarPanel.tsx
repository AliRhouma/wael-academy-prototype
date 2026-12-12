import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronLeft, ChevronRight, CirclePlay, Clock, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useData } from "@/stores/useData"
import { useAuth } from "@/stores/useAuth"
import type { Session } from "@/data/types"
import { matiereKey } from "@/data/matiere"
import { BASE, MONTHS, WEEKDAYS, dayLabel, parseDay, relativeDay, stateOf, v2VideoPath, weekStart } from "@/features/student-v2/lib"
import { addDays, dateKey, type SessionState } from "@/features/student/calendar/schedule"
import { towerOf } from "@/features/mobilegame/onboarding/flow"
import { TowerCrop, towerArt } from "@/features/mobilegame/onboarding/art3d"
import calendarIcon from "@/assets/hud/calendar.webp"
import { TabButton } from "./StudyPanel"
import { towerInfo } from "./townLayout"

/**
 * « الرزنامة » — the student's séances, kept simple (the month grid was too busy: 35 framed cells, cut-off
 * matière names, five colour signals, two switches). One view:
 *
 *  - the WEEK on top: « هالأسبوع · 7 – 13 ديسمبر », arrows on the left; seven days Monday (right) → Sunday,
 *    each its weekday, its date and one dot per séance (navy coming, grey over, coral on air, hollow coral
 *    put off); today outlined, the chosen day filled navy;
 *  - the chosen DAY under it: « اليوم · السبت 12 ديسمبر · 2 حصص », then one big card per séance (two a row):
 *    the matière's tower, its full name, a state chip, the hours, the teacher, and one action — « ادخل للحصّة »
 *    on air, « التسجيل » when the replay is up, « التفاصيل » before; a free day says « نهار فاضي » and offers
 *    the next séance.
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

  const step = (dir: 1 | -1) => setSelected(dateKey(addDays(parseDay(selected), dir * 7)))
  const dayList = byDay.get(selected) ?? []
  // a free day offers the next day that has a séance
  const nextDay = useMemo(() => [...byDay.keys()].filter((k) => k > selected).sort()[0], [byDay, selected])
  const near = ["اليوم", "غدوة", "البارح"].includes(relativeDay(selected, now))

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

          {/* seven days, Monday on the right: the weekday, the date, one dot per séance */}
          <div className="grid shrink-0 grid-cols-7 gap-1.5">
            {days.map((d) => {
              const key = dateKey(d)
              const list = byDay.get(key) ?? []
              const isSel = key === selected
              const isToday = key === today
              return (
                <button
                  key={key}
                  type="button"
                  data-uisfx="select"
                  onClick={() => setSelected(key)}
                  aria-pressed={isSel}
                  aria-label={`${dayLabel(key)}${list.length ? ` — ${list.length} حصص` : ""}`}
                  className={cn(
                    "flex flex-col items-center gap-0.5 rounded-[12px] border-2 py-1.5 transition-colors",
                    isSel ? "border-[#172e5b] bg-[#172e5b] text-white" : isToday ? "border-[#172e5b] bg-white" : "border-transparent hover:bg-white/70",
                  )}
                >
                  <span className={cn("text-[calc(6.6px*var(--ts))] font-bold", isSel ? "text-white/80" : "text-[#586989]")}>{WEEKDAYS[d.getDay()].replace(/^ال/, "")}</span>
                  <span className={cn("text-[calc(11px*var(--ts))] font-black leading-none tabular-nums", !isSel && key < today && "text-[#586989]/60")}>{d.getDate()}</span>
                  <span className="flex h-2 items-center gap-[3px]">
                    {list.slice(0, 3).map((s) => (
                      <span key={s.id} className={cn("size-1.5 rounded-full", isSel ? (st(s) === "reportee" ? "border-[1.5px] border-white bg-transparent" : "bg-white") : DOT[st(s)])} />
                    ))}
                  </span>
                </button>
              )
            })}
          </div>

          {/* the chosen day: its title, then its séances as cards (two a row) */}
          <p className="shrink-0 border-t-2 border-[#172e5b]/10 pt-2 text-[calc(8.4px*var(--ts))] font-black">
            {near ? (
              <>
                {relativeDay(selected, now)}
                <span className="font-bold text-[#586989]"> · {dayLabel(selected)}</span>
              </>
            ) : (
              dayLabel(selected)
            )}
            <span className="font-bold text-[#586989]"> · {dayList.length === 0 ? "ما فمّا حتّى حصّة" : dayList.length === 1 ? "حصّة وحدة" : `${dayList.length} حصص`}</span>
          </p>
          <ol className="grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-2 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
            {dayList.map((s) => {
              const state = st(s)
              const key = keyOf(s)
              return (
                <li key={s.id} className={cn("flex items-center gap-2.5 rounded-[14px] border-2 bg-white p-2", state === "en-cours" ? "border-[#e0584a]" : "border-[#172e5b]/12")}>
                  <span className="grid h-14 w-12 shrink-0 place-items-center rounded-[10px] bg-[linear-gradient(#cfeef5,#f3fbf0)]">
                    {key ? <TowerCrop src={towerArt(key)} className="h-12 w-10" /> : <Clock className="size-6" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span dir="auto" className={cn("truncate text-[calc(9px*var(--ts))] font-black", state === "reportee" && "line-through decoration-[#e0584a]")}>
                        {label(s)}
                      </span>
                      <span className={cn("shrink-0 rounded-full px-1.5 text-[calc(6.2px*var(--ts))] font-black leading-[1.6]", CHIP[state].cls)}>{CHIP[state].text}</span>
                    </span>
                    <span className="block text-[calc(7.4px*var(--ts))] font-black tabular-nums">
                      <bdi dir="ltr">
                        {s.startTime} – {s.endTime}
                      </bdi>
                    </span>
                    {teacherOf(s) && <span className="block truncate text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">{teacherOf(s)}</span>}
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
              <li className="col-span-2 grid place-items-center gap-2 rounded-[14px] border-2 border-dashed border-[#172e5b]/20 px-3 py-6 text-center">
                <span className="text-[calc(8px*var(--ts))] font-bold text-[#586989]">نهار فاضي — ما عندك حتّى حصّة.</span>
                {nextDay && (
                  <button
                    type="button"
                    data-uisfx="forward"
                    onClick={() => setSelected(nextDay)}
                    className="h-10 rounded-full border-2 border-[#172e5b] bg-white px-4 text-[calc(7.6px*var(--ts))] font-black transition-transform active:scale-95"
                  >
                    أقرب حصّة: {relativeDay(nextDay, now)}
                  </button>
                )}
              </li>
            )}
          </ol>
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
