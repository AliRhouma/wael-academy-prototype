import { create } from "zustand"
import raw from "./waelBooks.json"

/**
 * The Wael books (« كتب وائل ») sold on waeldocuments.com — the whole « nos-livres » catalogue (173 books),
 * built by `scripts/waelbooks/build.py` from the site's store API. The town's Shop shows them by year and
 * section, each with its Scenario 3D book (one per subject, `src/assets/books/<subject>.webp`); its page images
 * stay on waeldocuments.com and are shown from there (the cover is the first one).
 *
 * The bag and « كتبي » live in memory only (a prototype: ordering sends nothing anywhere).
 */
export type Subject =
  | "math" | "physique" | "svt" | "arabe" | "francais" | "anglais" | "philo" | "histgeo" | "islam" | "info"
  | "eco" | "gestion" | "tech" | "langues" | "dessin" | "pack" | "trimestre" | "concours"
export type Kind = "cours" | "devoirs" | "epreuves" | "trimestre" | "pack" | "concours"

export type Book = {
  id: number
  /** the book's code on the site, « MMy », « 3S2 » */
  code: string
  title: string
  /** in dinars */
  price: number
  /** the price before the discount, when there is one */
  was?: number
  out?: true
  print?: "noir" | "couleurs"
  /** the term, for a « trimestre » book */
  tri?: number
  /** the student years it is for (`programme.json` ids, plus « y-6 » and « reo ») */
  shelves: string[]
  subject: Subject
  kind: Kind
  /** page images, paths under waeldocuments.com/wp-content/uploads/ — the first is the cover */
  pages: string[]
  /** its page on waeldocuments.com */
  url: string
}

export const BOOKS = raw as Book[]
export const BOOK = new Map(BOOKS.map((b) => [b.id, b]))

export const pageUrl = (path: string) => `https://waeldocuments.com/wp-content/uploads/${path}`

const ART = import.meta.glob<string>("@/assets/books/*.webp", { eager: true, import: "default" })
/** a subject's Scenario 3D book */
export const bookArt = (s: Subject) => ART[`/src/assets/books/${s}.webp`]

export const SUBJECT_AR: Record<Subject, string> = {
  math: "رياضيات",
  physique: "فيزياء",
  svt: "علوم الحياة والأرض",
  arabe: "عربية",
  francais: "فرنسية",
  anglais: "أنقليزية",
  philo: "فلسفة",
  histgeo: "تاريخ وجغرافيا",
  islam: "تفكير إسلامي",
  info: "إعلامية",
  eco: "اقتصاد",
  gestion: "تصرّف",
  tech: "تقنية",
  langues: "لغات اختيارية",
  dessin: "تربية تشكيلية",
  pack: "باك كتب",
  trimestre: "كل المواد",
  concours: "مناظرة",
}

/** what kind of book — a small ribbon on its card. #… literals: the game's palette on painted cards. */
export const KIND: Record<Kind, { ar: string; bg: string; fg: string }> = {
  cours: { ar: "دروس وتمارين", bg: "#0491a5", fg: "#ffffff" },
  devoirs: { ar: "فروض", bg: "#172e5b", fg: "#ffffff" },
  epreuves: { ar: "امتحانات سابقة", bg: "#e0584a", fg: "#ffffff" },
  trimestre: { ar: "الثلاثي", bg: "#8cc614", fg: "#172e5b" },
  pack: { ar: "باك كامل", bg: "#f5b301", fg: "#172e5b" },
  concours: { ar: "مناظرات", bg: "#e0584a", fg: "#ffffff" },
}
export const kindLabel = (b: Book) => (b.kind === "trimestre" && b.tri ? `الثلاثي ${["", "الأول", "الثاني", "الثالث"][b.tri]}` : KIND[b.kind].ar)

const SECTION_AR: Record<string, string> = {
  sci: "علوم تجريبية",
  math: "رياضيات",
  tech: "تقنية",
  info: "إعلامية",
  eco: "اقتصاد وتصرّف",
  lettres: "آداب",
  sport: "رياضة",
}
const sec = (prefix: string, keys: string[]) => keys.map((k) => ({ id: `${prefix}-${k}`, ar: SECTION_AR[k] }))

export type Level = { id: string; ar: string; sections?: { id: string; ar: string }[] }
/** the shelves of the shop, youngest first */
export const LEVELS: Level[] = [
  { id: "y-6", ar: "السادسة" },
  { id: "y-7", ar: "السابعة" },
  { id: "y-8", ar: "الثامنة" },
  { id: "y-9", ar: "التاسعة" },
  { id: "y-1", ar: "الأولى" },
  { id: "y-2", ar: "الثانية", sections: sec("y-2", ["sci", "eco", "info", "lettres"]) },
  { id: "y-3", ar: "الثالثة", sections: sec("y-3", ["sci", "math", "tech", "info", "eco", "lettres"]) },
  { id: "y-bac", ar: "الباكالوريا", sections: sec("y-bac", ["sci", "math", "tech", "info", "eco", "lettres", "sport"]) },
  { id: "reo", ar: "إعادة التوجيه" },
]

/** a shelf id → its level and section (« y-bac-sci » → y-bac, y-bac-sci) */
export function placeOf(shelf: string | undefined): { level: string; section?: string } {
  for (const l of LEVELS) {
    if (l.id === shelf) return { level: l.id, section: l.sections?.[0].id }
    const s = l.sections?.find((x) => x.id === shelf)
    if (s) return { level: l.id, section: s.id }
    if (l.sections && shelf?.startsWith(`${l.id}-`)) return { level: l.id, section: l.sections[0].id }
  }
  return { level: "y-bac", section: "y-bac-sci" }
}

export const shelfAr = (shelf: string) => {
  const l = LEVELS.find((x) => x.id === shelf || x.sections?.some((s) => s.id === shelf))
  if (!l) return shelf
  const s = l.sections?.find((x) => x.id === shelf)
  return s ? `${l.id === "y-bac" ? "باك" : l.ar.split(" ")[0]} ${s.ar}` : l.ar
}

const KIND_ORDER: Kind[] = ["trimestre", "cours", "devoirs", "epreuves", "concours", "pack"]
/** core subjects first, the optional languages and art after them */
const SUBJECT_ORDER = Object.keys(SUBJECT_AR) as Subject[]
/** the books of one shelf: by subject (core first), each subject's lessons, homework then past exams; packs last */
export function booksOn(shelf: string): Book[] {
  const packLast = (b: Book) => (b.kind === "pack" ? 1 : 0)
  return BOOKS.filter((b) => b.shelves.includes(shelf)).sort(
    (a, b) =>
      packLast(a) - packLast(b) ||
      SUBJECT_ORDER.indexOf(a.subject) - SUBJECT_ORDER.indexOf(b.subject) ||
      KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
      (a.tri ?? 0) - (b.tri ?? 0) ||
      a.code.localeCompare(b.code),
  )
}
export const levelCount = (l: Level) =>
  new Set(BOOKS.filter((b) => b.shelves.some((s) => s === l.id || l.sections?.some((x) => x.id === s))).map((b) => b.id)).size

/** « 34,5 د.ت » */
export const dt = (n: number) => `${n.toLocaleString("fr-FR", { maximumFractionDigits: 3 })} د.ت`

/** the bag (book id → how many copies) and the books ordered — in memory */
type Bag = {
  bag: Record<number, number>
  mine: number[]
  add: (id: number) => void
  /** one copy less; the last one leaves the bag */
  less: (id: number) => void
  remove: (id: number) => void
  /** sends the bag (a mock), returns how many copies */
  order: () => number
}
export const useBookBag = create<Bag>()((set, get) => ({
  bag: {},
  mine: [],
  add: (id) => set((s) => ({ bag: { ...s.bag, [id]: (s.bag[id] ?? 0) + 1 } })),
  less: (id) =>
    set((s) => {
      const bag = { ...s.bag }
      if ((bag[id] ?? 0) > 1) bag[id] -= 1
      else delete bag[id]
      return { bag }
    }),
  remove: (id) =>
    set((s) => {
      const bag = { ...s.bag }
      delete bag[id]
      return { bag }
    }),
  order: () => {
    const { bag, mine } = get()
    const ids = Object.keys(bag).map(Number)
    set({ mine: [...ids.filter((id) => !mine.includes(id)), ...mine], bag: {} })
    return Object.values(bag).reduce((t, n) => t + n, 0)
  },
}))
/** copies in the bag */
export const bagCount = (bag: Record<number, number>) => Object.values(bag).reduce((t, n) => t + n, 0)
