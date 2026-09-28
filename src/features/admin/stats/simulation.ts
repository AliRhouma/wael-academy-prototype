import { useEffect } from "react"
import { create } from "zustand"
import type { Chapter, Lesson, Session, Subject, Year } from "@/data/types"

/**
 * « Statistiques en direct » — the numbers behind the screen, SIMULATED.
 *
 * This is MOCK DATA, not an engine: the prototype has no backend and the store
 * holds no events, so the live figures cannot be derived from it (CLAUDE.md,
 * « In-memory data »). Like the seed, it only supplies believable numbers.
 *
 * The prototype has no backend, so this module plays the part the platform's
 * analytics will play: who is on the site right now and where, who has which
 * lesson open, who opened the recordings on a given day. It is shaped like the
 * real thing on purpose (see docs/statistiques.md) — a presence count
 * refreshed every few seconds, « open » events per lesson and per recording,
 * daily aggregates — so the screen can be wired to the API by replacing this
 * file and nothing else.
 *
 * Everything is seeded: the same lesson is always as popular, the same past day
 * always had the same visitors, so a demo tells the same story twice. Only the
 * live part moves, by a small random walk around a daily curve.
 */

// ------------------------------------------------------------------- knobs

/** Élèves registered on the platform — the population every rate applies to. */
export const REGISTERED = 3_800
/** How often the live numbers move, in ms. */
export const TICK_MS = 5_000
/** How many minutes the « dernière heure » curve shows, one point per minute. */
const HOUR_POINTS = 60
/** Days of history kept for « Jour par jour ». */
export const HISTORY_DAYS = 30

/**
 * Share of the élèves online at each hour of a school day. Evenings carry the
 * platform: the live séances run 19:30–21:00 and revision follows them.
 */
const HOUR_CURVE = [
  0.006, 0.003, 0.002, 0.001, 0.001, 0.002, 0.006, 0.012, 0.014, 0.012, 0.011, 0.013,
  0.018, 0.02, 0.017, 0.016, 0.021, 0.028, 0.038, 0.052, 0.074, 0.071, 0.048, 0.021,
]

export type Area = "home" | "lessons" | "recordings" | "live" | "offers" | "other"

/** Where an élève can be, in the order the screen lists them. */
export const AREAS: { key: Area; label: string }[] = [
  { key: "lessons", label: "Cours" },
  { key: "recordings", label: "Replays" },
  { key: "live", label: "Séances en direct" },
  { key: "home", label: "Accueil" },
  { key: "offers", label: "Offres" },
  { key: "other", label: "Autres pages" },
]

// --------------------------------------------------------------- randomness

/** mulberry32 — small, fast, good enough, and reproducible from a seed. */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A stable number for a string — the seed a lesson or a day grows from. */
function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** Split `total` into integers proportional to `weights` (largest remainders). */
function apportion(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, w) => a + w, 0) || 1
  const raw = weights.map((w) => (w / sum) * total)
  const out = raw.map(Math.floor)
  let left = total - out.reduce((a, v) => a + v, 0)
  const order = raw.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0])
  for (let k = 0; left > 0 && k < order.length; k++, left--) out[order[k][1]]++
  return out
}

// ------------------------------------------------------------------ catalog

/** What the simulator needs from the store — handed in by the screen. */
export interface Catalog {
  years: Year[]
  subjects: Subject[]
  chapters: Chapter[]
  lessons: Lesson[]
  sessions: Session[]
  studentNames: string[]
}

export interface LessonRef {
  id: string
  title: string
  subject: string
  level: string
  chapter: string
  /** Relative popularity — a few lessons take most of the traffic. */
  weight: number
}

export interface RecordingRef {
  id: string
  title: string
  subject: string
  level: string
  date: string
  weight: number
}

/** Multiply each item's weight by 1/rank^0.85, the rank drawn from a seed. */
function zipf<T extends { weight: number }>(items: T[], key: (x: T) => number) {
  const ranked = [...items].sort((a, b) => key(a) - key(b))
  ranked.forEach((x, i) => {
    x.weight = (x.weight || 1) / Math.pow(i + 1, 0.85)
  })
}

function indexCatalog(c: Catalog) {
  const yearName = new Map(c.years.map((y) => [y.id, y.name]))
  const subjectOf = new Map(c.subjects.map((s) => [s.id, s]))
  const chapterOf = new Map(c.chapters.map((ch) => [ch.id, ch]))

  const lessons: LessonRef[] = c.lessons
    .filter((l) => l.kind === "cours" || l.kind === "exercice" || l.videoUrl)
    // A lesson whose chapter names no matière cannot be placed on a shelf: it
    // would read « — · — » in every list. Leave it out of the traffic.
    .filter((l) => chapterOf.get(l.chapterId)?.subjectIds.some((id) => subjectOf.has(id)))
    .map((l) => {
      const ch = chapterOf.get(l.chapterId)
      const subject = ch?.subjectIds.map((id) => subjectOf.get(id)).find(Boolean)
      return {
        id: l.id,
        title: l.title,
        subject: subject?.name ?? "—",
        level: yearName.get(ch?.yearIds[0] ?? subject?.yearId ?? "") ?? "—",
        chapter: ch?.name ?? "—",
        weight: 0,
      }
    })
  // Popularity by RANK, Zipf-like (1/rank): a handful of lessons carry the
  // evening and the rest form a long tail — the shape real traffic takes. The
  // rank itself is seeded, so the same lesson always leads.
  zipf(lessons, (l) => hash(`pop:${l.id}`))

  const today = isoDay(new Date())
  const recordings: RecordingRef[] = c.sessions
    .filter((s) => s.date <= today)
    .map((s) => {
      const r = rng(hash(s.id))
      const subject = subjectOf.get(s.subjectIds[0])
      // Recent replays are watched more — the night after, and before the devoir.
      const age = Math.max(0, daysBetween(s.date, today))
      return {
        id: s.id,
        title: s.title,
        subject: subject?.name ?? "—",
        level: yearName.get(s.yearIds[0]) ?? "—",
        date: s.date,
        // Recency on top of the rank: a replay is watched the week it is fresh.
        weight: (0.6 + r() * 0.8) / (1 + age / 12),
      }
    })
  zipf(recordings, (x) => hash(`pop:${x.id}`))

  // Bac années weigh more: the platform is mostly its bacheliers this term.
  const levels = c.years.map((y) => ({
    id: y.id,
    name: y.name,
    // « Bac » in the French names, « باك » in the Arabic ones.
    weight: (/bac|باك/i.test(y.name) ? 3.2 : 1) * (0.6 + rng(hash(y.id))() * 0.8),
  }))

  return { lessons, recordings, levels }
}

// -------------------------------------------------------------------- dates

export function isoDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00`) - Date.parse(`${a}T00:00:00`)) / 86_400_000)
}

function hourFraction(d: Date): number {
  return d.getHours() + d.getMinutes() / 60
}

/** The curve at a fractional hour, weekend-shaped on Saturday and Sunday. */
function curveAt(h: number, weekday: number): number {
  const i = Math.floor(h) % 24
  const j = (i + 1) % 24
  const f = h - Math.floor(h)
  const v = HOUR_CURVE[i] * (1 - f) + HOUR_CURVE[j] * f
  // Weekends: fewer live séances, more revision in the afternoon.
  if (weekday === 0 || weekday === 6) return v * (h >= 10 && h <= 18 ? 1.35 : 0.8)
  return v
}

// ------------------------------------------------------------------ history

export interface DayStats {
  date: string
  /** Distinct élèves who opened at least one recording that day. */
  recordingVisitors: number
  recordingViews: number
  /** Average minutes watched per view. */
  avgWatchMin: number
  lessonOpens: number
  /** Distinct élèves on the site that day. */
  siteVisitors: number
  /** Recording visitors hour by hour (0–23). */
  hourly: number[]
  topRecordings: { ref: RecordingRef; views: number }[]
  topLessons: { ref: LessonRef; opens: number }[]
  /** True for today: the numbers are still growing. */
  partial: boolean
}

function buildDay(date: string, idx: ReturnType<typeof indexCatalog>, now: Date): DayStats {
  const r = rng(hash(`day:${date}`))
  const weekday = new Date(`${date}T12:00:00`).getDay()
  const isToday = date === isoDay(now)
  const upTo = isToday ? hourFraction(now) : 24

  // A devoir week (every third week, Wednesday–Friday) lifts the replays.
  const devoir = Math.floor(daysBetween("2026-01-05", date) / 7) % 3 === 0 && weekday >= 3 && weekday <= 5 ? 1.45 : 1
  const mood = (0.85 + r() * 0.3) * devoir

  const hourly = HOUR_CURVE.map((_, h) => {
    if (h >= Math.ceil(upTo)) return 0
    const part = h + 1 > upTo ? upTo - h : 1
    return Math.round(curveAt(h + 0.5, weekday) * REGISTERED * 0.55 * mood * part * (0.85 + r() * 0.3))
  })
  const hourSum = hourly.reduce((a, v) => a + v, 0)
  // People come back within a day: distinct visitors ≈ 62 % of the hour sums.
  const recordingVisitors = Math.round(hourSum * 0.62)
  const recordingViews = Math.round(recordingVisitors * (1.7 + r() * 0.6))
  const siteVisitors = Math.round(recordingVisitors * (2.1 + r() * 0.4))
  const lessonOpens = Math.round(siteVisitors * (1.2 + r() * 0.5))

  const recs = idx.recordings.filter((x) => x.date <= date)
  const recViews = apportion(recordingViews, recs.map((x) => x.weight * (0.5 + r())))
  const topRecordings = recs
    .map((ref, i) => ({ ref, views: recViews[i] }))
    .filter((x) => x.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, 8)

  const lesOpens = apportion(lessonOpens, idx.lessons.map((x) => x.weight * (0.5 + r())))
  const topLessons = idx.lessons
    .map((ref, i) => ({ ref, opens: lesOpens[i] }))
    .filter((x) => x.opens > 0)
    .sort((a, b) => b.opens - a.opens)
    .slice(0, 8)

  return {
    date,
    recordingVisitors,
    recordingViews,
    avgWatchMin: Math.round((18 + r() * 14) * 10) / 10,
    lessonOpens,
    siteVisitors,
    hourly,
    topRecordings,
    topLessons,
    partial: isToday,
  }
}

// --------------------------------------------------------------------- live

export interface FeedEvent {
  id: number
  at: number
  who: string
  kind: "lesson" | "recording" | "live" | "signin" | "offer"
  what: string
  level: string
}

export interface LiveState {
  ready: boolean
  paused: boolean
  updatedAt: number
  online: number
  /** One point per minute, oldest first; the last one is « now ». */
  lastHour: { at: number; online: number }[]
  byArea: Record<Area, number>
  byLevel: { name: string; online: number }[]
  lessonsNow: { ref: LessonRef; viewers: number }[]
  recordingsNow: { ref: RecordingRef; viewers: number }[]
  liveRooms: { title: string; subject: string; level: string; attendees: number }[]
  feed: FeedEvent[]
  history: DayStats[]
  /**
   * Per lesson: opens today and on the last 7 days (oldest first). `viewersNow`
   * keeps the story straight — everyone watching now opened it today, and some
   * who opened it earlier have left.
   */
  lessonDays: (id: string, viewersNow?: number) => { today: number; week: number[]; completion: number }
  start: (c: Catalog) => void
  setPaused: (p: boolean) => void
}

let timer: ReturnType<typeof setInterval> | null = null
let users = 0
/** Set by the store factory: one clock for however many screens are open. */
let ticker: (() => void) | null = null
let feedSeq = 0

export const useLiveStats = create<LiveState>((set, get) => {
  let idx: ReturnType<typeof indexCatalog> | null = null
  let names: string[] = []
  let sessions: Session[] = []
  const walk = rng(hash(`live:${isoDay(new Date())}`))

  /** Where the curve says the site should be now, with a slow drift around it. */
  const target = (d: Date, drift: number) =>
    Math.max(3, Math.round(curveAt(hourFraction(d), d.getDay()) * REGISTERED * drift))

  const areaShares = (d: Date): Record<Area, number> => {
    const h = hourFraction(d)
    const liveHours = h >= 19.5 && h < 21 && d.getDay() !== 0
    return {
      lessons: 0.3 + walk() * 0.06,
      recordings: (liveHours ? 0.16 : 0.3) + walk() * 0.05,
      // No séance, nobody in one: out of their hours the live area is empty,
      // so the tile and the « Séances en direct » card never disagree.
      live: liveHours ? 0.34 + walk() * 0.06 : 0,
      home: 0.12 + walk() * 0.04,
      offers: 0.04 + walk() * 0.02,
      other: 0.05 + walk() * 0.02,
    }
  }

  let drift = 1

  const step = (d: Date, append: boolean) => {
    if (!idx) return
    const s = get()
    drift = clamp(drift + (walk() - 0.5) * 0.04, 0.82, 1.2)
    const goal = target(d, drift)
    // Move a third of the way to the goal, plus a little noise: live, not jumpy.
    const online = Math.max(1, Math.round(s.online + (goal - s.online) / 3 + (walk() - 0.5) * goal * 0.04))

    const shares = areaShares(d)
    const counts = apportion(online, AREAS.map((a) => shares[a.key]))
    const byArea = Object.fromEntries(AREAS.map((a, i) => [a.key, counts[i]])) as Record<Area, number>

    const levelCounts = apportion(online, idx.levels.map((l) => l.weight * (0.9 + walk() * 0.2)))
    const byLevel = idx.levels
      .map((l, i) => ({ name: l.name, online: levelCounts[i] }))
      .filter((l) => l.online > 0)
      .sort((a, b) => b.online - a.online)

    // Lessons open now: the « Cours » area spread over the lessons by popularity.
    const lesCounts = apportion(byArea.lessons, idx.lessons.map((l) => l.weight * (0.7 + walk() * 0.6)))
    const lessonsNow = idx.lessons
      .map((ref, i) => ({ ref, viewers: lesCounts[i] }))
      .filter((x) => x.viewers > 0)
      .sort((a, b) => b.viewers - a.viewers)

    const recCounts = apportion(byArea.recordings, idx.recordings.map((x) => x.weight * (0.7 + walk() * 0.6)))
    const recordingsNow = idx.recordings
      .map((ref, i) => ({ ref, viewers: recCounts[i] }))
      .filter((x) => x.viewers > 0)
      .sort((a, b) => b.viewers - a.viewers)

    // Live rooms: tonight's séances, or — out of their hours — none.
    const rooms = byArea.live > 5 ? pickRooms(d) : []
    const roomCounts = apportion(byArea.live, rooms.map((_, i) => 1 / (1 + i * 0.35)))
    const liveRooms = rooms.map((room, i) => ({ ...room, attendees: roomCounts[i] }))

    const lastHour = append
      ? [...s.lastHour.slice(-(HOUR_POINTS - 1)), { at: d.getTime(), online }]
      : [...s.lastHour.slice(0, -1), { at: s.lastHour.at(-1)?.at ?? d.getTime(), online }]

    set({
      online,
      byArea,
      byLevel,
      lessonsNow,
      recordingsNow,
      liveRooms,
      lastHour,
      updatedAt: d.getTime(),
      feed: [...newEvents(d, online), ...s.feed].slice(0, 40),
    })

    // Today's numbers grow with the evening.
    const today = isoDay(d)
    if (s.history.at(-1)?.date === today && append) {
      set({ history: [...s.history.slice(0, -1), buildDay(today, idx, d)] })
    }
  }

  const pickRooms = (d: Date) => {
    const today = isoDay(d)
    const tonight = sessions.filter((x) => x.date === today)
    const pool = (tonight.length ? tonight : sessions).slice(0, 60)
    const r = rng(hash(`rooms:${today}`))
    const n = Math.min(pool.length, 4 + Math.floor(r() * 4))
    const chosen = [...pool].sort(() => r() - 0.5).slice(0, n)
    return chosen.map((x) => {
      const rec = idx?.recordings.find((y) => y.id === x.id)
      return { title: x.title, subject: rec?.subject ?? "—", level: rec?.level ?? "—" }
    })
  }

  const newEvents = (d: Date, online: number): FeedEvent[] => {
    if (!idx) return []
    // Roughly one event per 25 élèves online per tick, at least one.
    const n = Math.max(1, Math.min(6, Math.round((online / 25) * (0.6 + walk() * 0.8))))
    const out: FeedEvent[] = []
    for (let i = 0; i < n; i++) {
      const who = names.length ? names[Math.floor(walk() * names.length)] : "Un élève"
      const roll = walk()
      const at = d.getTime() - Math.floor(walk() * TICK_MS)
      if (roll < 0.42 && idx.lessons.length) {
        const l = pickWeighted(idx.lessons)
        out.push({ id: ++feedSeq, at, who, kind: "lesson", what: l.title, level: l.level })
      } else if (roll < 0.74 && idx.recordings.length) {
        const x = pickWeighted(idx.recordings)
        out.push({ id: ++feedSeq, at, who, kind: "recording", what: x.title, level: x.level })
      } else if (roll < 0.86) {
        const room = get().liveRooms[0]
        if (room) out.push({ id: ++feedSeq, at, who, kind: "live", what: room.title, level: room.level })
        else out.push({ id: ++feedSeq, at, who, kind: "signin", what: "", level: "" })
      } else if (roll < 0.97) {
        out.push({ id: ++feedSeq, at, who, kind: "signin", what: "", level: "" })
      } else {
        out.push({ id: ++feedSeq, at, who, kind: "offer", what: "Pas à pas", level: "" })
      }
    }
    return out.sort((a, b) => b.at - a.at)
  }

  function pickWeighted<T extends { weight: number }>(list: T[]): T {
    const total = list.reduce((a, x) => a + x.weight, 0)
    let t = walk() * total
    for (const x of list) {
      t -= x.weight
      if (t <= 0) return x
    }
    return list[list.length - 1]
  }

  // One clock for the whole store: a new point every minute, the last point
  // refreshed on every tick in between.
  ticker = () => {
    if (get().paused) return
    const d = new Date()
    const lastAt = get().lastHour.at(-1)?.at ?? 0
    step(d, d.getTime() - lastAt >= 60_000)
  }

  return {
    ready: false,
    paused: false,
    updatedAt: 0,
    online: 0,
    lastHour: [],
    byArea: { home: 0, lessons: 0, recordings: 0, live: 0, offers: 0, other: 0 },
    byLevel: [],
    lessonsNow: [],
    recordingsNow: [],
    liveRooms: [],
    feed: [],
    history: [],

    lessonDays: (id: string, viewersNow = 0) => {
      const ref = idx?.lessons.find((l) => l.id === id)
      const r = rng(hash(`lesson-days:${id}`))
      // Its share of a full day's lesson opens (≈ the day tile's figure).
      const total = idx?.lessons.reduce((a, l) => a + l.weight, 0) || 1
      const dayOpens = get().history.at(-2)?.lessonOpens ?? 1500
      const base = ((ref?.weight ?? 0) / total) * dayOpens
      const week = Array.from({ length: 7 }, (_, i) => base * (0.6 + r() * 0.8) * (i === 6 ? Math.max(0.05, hourFraction(new Date()) / 24) : 1))
      // Today holds at least the people in it now, plus those who came and went;
      // the whole week scales with it so the bars stay comparable.
      const floor = viewersNow * 2.2 + 1
      const ratio = week[6] < floor ? floor / Math.max(0.01, week[6]) : 1
      const scaled = week.map((v) => Math.round(v * ratio))
      return { today: scaled[6], week: scaled, completion: Math.round(38 + r() * 45) }
    },

    start: (c: Catalog) => {
      if (idx) return
      idx = indexCatalog(c)
      names = c.studentNames
      sessions = c.sessions
      const now = new Date()
      const history = Array.from({ length: HISTORY_DAYS }, (_, i) => {
        const d = new Date(now)
        d.setDate(d.getDate() - (HISTORY_DAYS - 1 - i))
        return buildDay(isoDay(d), idx!, now)
      })
      // The last hour, rebuilt backwards so the curve has a past on first paint.
      const lastHour = Array.from({ length: HOUR_POINTS }, (_, i) => {
        const at = new Date(now.getTime() - (HOUR_POINTS - 1 - i) * 60_000)
        return { at: at.getTime(), online: Math.round(target(at, 0.9 + walk() * 0.2)) }
      })
      set({ ready: true, history, lastHour, online: lastHour.at(-1)?.online ?? 0 })
      step(now, false)
    },

    setPaused: (p: boolean) => set({ paused: p }),
  }

})

/**
 * Start the simulation with the store's catalog and keep it ticking while at
 * least one screen uses it. Returns nothing: read the numbers with
 * `useLiveStats(selector)`.
 */
export function useLiveStatsClock(catalog: Catalog | null) {
  const start = useLiveStats((s) => s.start)
  useEffect(() => {
    if (!catalog) return
    start(catalog)
    users++
    if (!timer) timer = setInterval(() => ticker?.(), TICK_MS)
    return () => {
      users--
      if (users === 0 && timer) {
        clearInterval(timer)
        timer = null
      }
    }
  }, [catalog, start])
}
