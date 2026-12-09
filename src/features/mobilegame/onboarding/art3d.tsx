import { cn } from "@/lib/utils"
import { useAlpha } from "@/features/map/art"
import { TOWER_ART_OF } from "@/features/map/townLayout"
import { matiereKey, matiereOf } from "@/data/matiere"
import { SubjectIcon } from "@/components/icons/subjects"

/**
 * The first launch's 3D art (Scenario, the town's style — see FEATURES.md):
 *  - src/assets/flow3d/level_*.webp, sec_*.webp — levels and sections as 3D collectibles
 *  - src/assets/subjects3d/<key>.webp — وائل in 3D dressed for each matière
 * Read with a glob so a file that isn't delivered yet simply falls back to the
 * existing 2D art (no broken import).
 */
const files = import.meta.glob(["/src/assets/flow3d/*.webp", "/src/assets/subjects3d/*.webp"], { eager: true, query: "?url", import: "default" }) as Record<
  string,
  string
>
const url = (dir: string, key: string) => files[`/src/assets/${dir}/${key}.webp`]

/** The level tiles: « 1 », « 2 », « 3 », « Bac » → their 3D icon. */
export const levelArt = (mark: string) => url("flow3d", `level_${mark === "Bac" ? "bac" : mark}`)

const SECTION_KEY: Record<string, string> = {
  "رياضيات": "sec_math",
  "علوم": "sec_sciences",
  "علوم تجريبية": "sec_experimentales",
  "علوم تقنية": "sec_techniques",
  "إعلامية": "sec_informatique",
  "علوم إعلامية": "sec_informatique",
  "اقتصاد وتصرّف": "sec_eco_gestion",
  "اقتصاد وخدمات": "sec_eco_services",
  "آداب": "sec_lettres",
  "رياضة": "sec_sport",
}
export const sectionArt = (section: string | null | undefined) => (section ? url("flow3d", SECTION_KEY[section] ?? "") : undefined)

const SUBJECT_KEY: Record<string, string> = {
  "رياضيات": "math",
  "خوارزميات": "algo",
  "إعلامية": "info",
  "علوم فيزيائية": "physique",
  "علوم الحياة والأرض": "svt",
  "فرنسية": "francais",
  "أنڤليزية": "anglais",
  "عربية": "arabe",
  "الأدب العربي": "arabe",
  "تربية إسلامية": "islamique",
  "تفكير إسلامي": "islamique",
  "الحضارة العربية والإسلامية": "islamique",
  "تاريخ وجغرافيا": "histgeo",
  "تاريخ": "histoire",
  "جغرافيا": "geographie",
  "تربية مدنية": "civique",
  "أنظمة وتكنولوجيات المعلومات": "sti",
  "علوم بيولوجية": "biologie",
  "اختصاص رياضي": "sport",
  "اقتصاد": "economie",
  "تصرّف": "gestion",
  "ميكانيك": "mecanique",
  "تكنولوجيا": "mecanique",
  "كهرباء": "electricite",
  "ألمانية": "allemand",
  "إسبانية": "espagnol",
  "فلسفة": "philo",
}

/* ------------------------------------------------------------- towers */

const towers = import.meta.glob("/src/assets/town/building_tower_*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>
/** A subject tower's art (the town's): restored, or its old level-0 look — a tower you haven't unlocked yet. */
export const towerArt = (key: string | null, old = false) =>
  key ? towers[`/src/assets/town/building_tower_${TOWER_ART_OF[key] ?? key}${old ? "_l0" : ""}.webp`] : undefined

const inside = import.meta.glob(["/src/assets/towers-inside/*.webp", "/src/assets/towers-inside/*.mp4"], { eager: true, query: "?url", import: "default" }) as Record<
  string,
  string
>
/**
 * Inside a tower (Scenario): `door` = the tower on the flow's sky, its door lit
 * (the walk-in's first frame), `video` = the walk-in, `interior` = the hall it
 * ends on. Delivered for maths so far — the others walk in with a code zoom.
 */
export const towerInside = (key: string | null) => ({
  door: key ? inside[`/src/assets/towers-inside/door_${key}.webp`] : undefined,
  video: key ? inside[`/src/assets/towers-inside/enter_${key}.mp4`] : undefined,
  interior: key ? inside[`/src/assets/towers-inside/interior_${key}.webp`] : undefined,
})

/** A tower cropped to its visible outline (the town canvas is mostly air), contained and standing on the bottom. */
export function TowerCrop({ src, className }: { src: string | undefined; className?: string }) {
  const a = useAlpha(src ?? null)
  if (!src || !a?.box) return <div className={className} aria-hidden />
  const { left, top, right, bottom } = a.box
  return (
    <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} preserveAspectRatio="xMidYMax meet" className={className} aria-hidden>
      <image href={src} width={a.w} height={a.h} />
    </svg>
  )
}

/** The subject badge (وائل dressed for it) of a programme tower, as a URL. */
const BADGE_OF_TOWER: Record<string, string> = {
  maths: "math", physique: "physique", svt: "svt", arabe: "arabe", francais: "francais", anglais: "anglais", philo: "philo",
  histoire: "histoire", geographie: "geographie", islamique: "islamique", civique: "civique", informatique: "info",
  technologie: "mecanique", algo: "algo", sti: "sti", economie: "economie", gestion: "gestion", biologie: "biologie", sport: "sport",
  eveil: "svt",
}
export const subjectBadge = (towerKey: string) => url("subjects3d", BADGE_OF_TOWER[towerKey] ?? "")

/** A matière's badge: وائل in 3D when delivered, else the existing 2D badge. */
export function Subject3D({ name, className }: { name: string; className?: string }) {
  // the matière's own badge first (« تاريخ », « جغرافيا » have theirs), else its catalogue key's
  const src = url("subjects3d", SUBJECT_KEY[matiereOf(name)] ?? "") ?? url("subjects3d", SUBJECT_KEY[matiereKey(name)] ?? "")
  if (!src) return <SubjectIcon name={name} className={className} />
  return <img src={src} alt="" aria-hidden className={cn("select-none object-contain drop-shadow-[0_6px_8px_rgb(0_0_0/.25)]", className)} draggable={false} />
}
