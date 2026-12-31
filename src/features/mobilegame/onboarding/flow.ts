import { create } from "zustand"
import yearsSeed from "@/data/seed/years.json"
import programmeSeed from "@/data/seed/programme.json"
import quizSeed from "@/data/seed/onboarding-quiz.json"
import { matiereKey, matiereOf } from "@/data/matiere"
import type { Cycle, Year } from "@/data/types"

/**
 * The game app's first launch — « تعرّف على وائل » — before any account:
 * welcome → level (+ section) → favourite matière → 3 questions → result →
 * the account that keeps it. Research: docs/onboarding/*.md.
 *
 * The guest's answers live here, in memory (a refresh starts the flow over,
 * like every store in the prototype). The sign-up screen reads them so it
 * never asks twice, and the town greets the new account with the score.
 */

const YEARS = yearsSeed as unknown as Year[]
type Programme = { towers: Record<string, { ar: string; fr: string }>; years: Record<string, (string | number)[][]> }
const PROGRAMME = programmeSeed as unknown as Programme

/* ------------------------------------------------------------------ *
 * Levels and sections — straight from years.json, grouped by `level`.
 * ------------------------------------------------------------------ */

export interface LevelGroup {
  /** « أولى ثانوي », « باك »… as seeded. */
  level: string
  /** The cycle it belongs to — the loading screen's first switch. */
  cycle: Cycle
  /** What the big tile says. */
  short: string
  /** The 3D icon's key (« 1 », « 2 », « 3 », « Bac »); the levels without one show `num`. */
  mark: string
  /** The number on a tile that has no 3D icon yet. */
  num: string
  /** The years of the group; one with no section → no section step. */
  years: Year[]
}

/** [level as seeded, tile word, 3D icon key, number] — in the order they're taught. */
const SHORT: [string, string, string, string][] = [
  ["سابعة أساسي", "سابعة", "7", "7"],
  ["ثامنة أساسي", "ثامنة", "8", "8"],
  ["تاسعة أساسي", "تاسعة", "9", "9"],
  ["أولى ثانوي", "أولى", "1", "1"],
  ["ثانية ثانوي", "ثانية", "2", "2"],
  ["ثالثة ثانوي", "ثالثة", "3", "3"],
  ["باك", "باك", "Bac", "Bac"],
]

export const LEVEL_GROUPS: LevelGroup[] = SHORT.flatMap(([level, short, mark, num]) => {
  const years = YEARS.filter((y) => y.level === level).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  return years.length ? [{ level, cycle: years[0].cycle, short, mark, num, years }] : []
})

/** The loading screen's two stages: إعدادي · ثانوي (the bac sits with the lycée). */
export type Stage = "college" | "lycee"
export const STAGES: { key: Stage; label: string }[] = [
  { key: "college", label: "إعدادي" },
  { key: "lycee", label: "ثانوي" },
]
export const stageOf = (cycle: Cycle | undefined): Stage => (cycle === "college" ? "college" : "lycee")
export const groupsOfStage = (stage: Stage) => LEVEL_GROUPS.filter((g) => stageOf(g.cycle) === stage)

export const yearById = (id: string | null) => YEARS.find((y) => y.id === id) ?? null
export const groupOf = (year: Year | null) => LEVEL_GROUPS.find((g) => g.level === year?.level) ?? null

/** « باك علوم تجريبية », « أولى ثانوي » — for summaries. */
export function yearLabel(year: Year | null): string {
  if (!year) return ""
  const g = groupOf(year)
  return year.section ? `${g?.short ?? year.level} ${year.section}` : year.level
}

/* ------------------------------------------------------------------ *
 * Matières of a year — the official programme (seed/programme.json, the
 * same list the town builds its towers from): one card per EXAM subject,
 * the heaviest coefficient first. Histoire and géographie are two matières,
 * like their two towers.
 * ------------------------------------------------------------------ */

export interface Matiere {
  /** The seeded subject name — what the quiz and the badges key from. */
  name: string
  /** The matière as the student reads it (« رياضيات », not « Bac Math - Maths »). */
  label: string
  principal: boolean
  /** Its coefficient in the year's exam. */
  coef: number
}

/** Programme tower → the matière name the quizzes and the 3D badges are filed under. */
const MATIERE_OF_TOWER: Record<string, string> = {
  maths: "رياضيات",
  physique: "علوم فيزيائية",
  chimie: "علوم فيزيائية",
  sciphys: "علوم فيزيائية",
  svt: "علوم الحياة والأرض",
  arabe: "عربية",
  francais: "فرنسية",
  anglais: "أنڤليزية",
  philo: "فلسفة",
  histoire: "تاريخ",
  geographie: "جغرافيا",
  islamique: "تفكير إسلامي",
  civique: "تربية مدنية",
  informatique: "إعلامية",
  technologie: "تكنولوجيا",
  mecanique: "تكنولوجيا",
  electrique: "تكنولوجيا",
  algo: "خوارزميات",
  sti: "أنظمة وتكنولوجيات المعلومات",
  economie: "اقتصاد",
  gestion: "تصرّف",
  biologie: "علوم بيولوجية",
  sport: "اختصاص رياضي",
}

/** The matière a town tower stands for (« maths » → « رياضيات »), as the quiz names it. */
export const matiereOfTower = (key: string): string => MATIERE_OF_TOWER[key] ?? PROGRAMME.towers[key]?.ar ?? key

/** The town tower of a matière (« تاريخ » → « histoire »), to show it beside وائل. */
export function towerOf(name: string | null): string | null {
  if (!name) return null
  if (name === "تربية إسلامية") return "islamique"
  // the bac technique's two towers teach under « تكنولوجيا » in the programme, but the subjects seed names them apart
  if (name === "ميكانيك") return "mecanique"
  if (name === "كهرباء") return "electrique"
  return Object.keys(MATIERE_OF_TOWER).find((k) => MATIERE_OF_TOWER[k] === name) ?? null
}

/**
 * Every tower a SUBJECT fills with its chapters and exams. One subject can feed two towers (sciences
 * physiques → physique and chimie; histoire-géographie → histoire and géographie) and a year has either
 * `sciphys` or the pair, so it is a list — `towerOf` keeps giving the one to draw. Keyed by the subject's own
 * name (the « Bac X - » prefix off), not by `matiereKey`, which files STI under technologie's badge.
 */
const TOWERS_OF_SUBJECT: Record<string, string[]> = {
  "علوم فيزيائية": ["sciphys", "physique", "chimie"],
  Physique: ["sciphys", "physique", "chimie"],
  "تاريخ وجغرافيا": ["histoire", "geographie"],
  "تاريخ": ["histoire"],
  "جغرافيا": ["geographie"],
  STI: ["sti"],
  Programmation: ["algo"],
}
export function subjectFillsTower(subjectName: string, tower: string, yearId: string): boolean {
  const name = matiereOf(subjectName)
  // 3ème Sciences de l'informatique: the seed's « إعلامية » is the section's algorithmique & programmation
  if (yearId === "y-3-info" && name === "إعلامية") return tower === "algo"
  return (TOWERS_OF_SUBJECT[name] ?? [towerOf(matiereKey(subjectName))]).includes(tower)
}

export function matieresOf(yearId: string | null): Matiere[] {
  const rows = (yearId && PROGRAMME.years[yearId]) || []
  return rows
    .map(([key, coef]) => ({ key: String(key), coef: Number(coef) }))
    .sort((a, b) => b.coef - a.coef)
    .map(({ key, coef }) => {
      // the collège, 1ère and 2ème call it « تربية إسلامية »; from 3ème it is « تفكير إسلامي »
      const name = key === "islamique" && /^y-[12789]($|-)/.test(yearId ?? "") ? "تربية إسلامية" : (MATIERE_OF_TOWER[key] ?? PROGRAMME.towers[key]?.ar ?? key)
      const label = key === "islamique" ? name : (PROGRAMME.towers[key]?.ar ?? name)
      return { name, label, principal: coef >= 3, coef }
    })
}

/* ------------------------------------------------------------------ *
 * The quiz — 3 questions from the programme, per (year, matière).
 * ------------------------------------------------------------------ */

export interface Question {
  lang: "fr" | "ar" | "en"
  q: string
  choices: string[]
  answer: number
  explain: string
  chapter: string
}

interface Entry {
  id: string
  matiere: string
  years: string[]
  questions: Question[]
}

const ENTRIES = (quizSeed as unknown as { entries: Entry[] }).entries

/**
 * Round 1: the year's own set (else the matière's generic one). Later rounds
 * take the matière's next set — the generic one first, then the other years'
 * — so « الجولة الثانية » is honestly new questions.
 */
export function quizFor(yearId: string | null, subjectName: string | null, round = 1): Question[] {
  if (!yearId || !subjectName) return []
  // a matière with its own sets (« تاريخ », « جغرافيا ») first, else its catalogue key
  const raw = matiereOf(subjectName)
  const key = ENTRIES.some((e) => e.matiere === raw) ? raw : matiereKey(subjectName)
  const own = ENTRIES.find((e) => e.matiere === key && e.years.includes(yearId))
  const generic = ENTRIES.find((e) => e.matiere === key && e.years.length === 0)
  const others = ENTRIES.filter((e) => e.matiere === key && e !== own && e !== generic)
  const sets = [own, generic, ...others].filter((e): e is Entry => !!e)
  return sets[(round - 1) % Math.max(1, sets.length)]?.questions.slice(0, 3) ?? []
}

/** Points the game app gives per right answer — the town's currency. */
export const POINTS_PER_RIGHT = 10

/* ------------------------------------------------------------------ *
 * The guest's run.
 * ------------------------------------------------------------------ */

interface OnboardingState {
  yearId: string | null
  subject: string | null
  /** The choice picked for each question, null while unanswered. */
  answers: (number | null)[]
  finished: boolean
  /** 1 for the guest's game; « عاود العب » (with an account) moves on. */
  round: number
  setYear: (id: string) => void
  setSubject: (name: string) => void
  answer: (index: number, choice: number) => void
  finish: () => void
  /** Play again (after the account) — same level and matière, fresh answers. */
  replay: () => void
  /** « دخول » on a locked tower: each knock shakes it and pops its padlock. */
  knocks: number
  knock: () => void
  /** The 3/3 walk-in played once for this run (not again when coming back to the result). */
  entered: boolean
  markEntered: () => void
}

export const useOnboarding = create<OnboardingState>()((set) => ({
  yearId: null,
  subject: null,
  answers: [null, null, null],
  finished: false,
  round: 1,
  knocks: 0,
  entered: false,
  setYear: (id) => set((s) => (s.yearId === id ? s : { yearId: id, subject: null, answers: [null, null, null], finished: false, round: 1, knocks: 0, entered: false })),
  setSubject: (name) => set((s) => (s.subject === name ? s : { subject: name, answers: [null, null, null], finished: false, round: 1, knocks: 0, entered: false })),
  answer: (index, choice) =>
    set((s) => {
      if (s.answers[index] != null) return s
      const answers = [...s.answers]
      answers[index] = choice
      return { answers }
    }),
  finish: () => set({ finished: true }),
  replay: () => set((s) => ({ answers: [null, null, null], finished: false, round: s.round + 1, entered: false })),
  knock: () => set((s) => ({ knocks: s.knocks + 1 })),
  markEntered: () => set({ entered: true }),
}))

/** Right answers so far — derived, never stored. */
export function useScore() {
  const { yearId, subject, answers, round } = useOnboarding()
  const questions = quizFor(yearId, subject, round)
  const right = answers.filter((a, i) => a != null && questions[i] && a === questions[i].answer).length
  return { right, total: questions.length || 3, points: right * POINTS_PER_RIGHT, questions }
}
