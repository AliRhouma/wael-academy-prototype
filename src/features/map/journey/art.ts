import type { TaskKind } from "./content"
import video from "@/assets/journey/video.webp"
import quiz from "@/assets/journey/quiz.webp"
import exercice from "@/assets/journey/exercice.webp"
import defi from "@/assets/journey/defi.webp"
import walk1 from "@/assets/journey/walk_1.webp"
import walk2 from "@/assets/journey/walk_2.webp"
import walk3 from "@/assets/journey/walk_3.webp"
import walk4 from "@/assets/journey/walk_4.webp"
export { default as bridgeArt } from "@/assets/journey/bridge.webp"
export { default as chestArt } from "@/assets/journey/chest.webp"
export { default as chestOpenArt } from "@/assets/journey/chest_open.webp"
export { default as lockArt } from "@/assets/journey/lock.webp"
export { default as trophyArt } from "@/assets/journey/trophy.webp"

const islands = import.meta.glob("/src/assets/journey/island_*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>
const ISLANDS = 5
/** The five islands of the trip, north to south, then the summit. A longer journey loops them. */
export const islandArt = (stage: number) => islands[`/src/assets/journey/island_${(stage % ISLANDS) + 1}.webp`]
export const islandThumb = (stage: number) => islands[`/src/assets/journey/island_${(stage % ISLANDS) + 1}_thumb.webp`]

/** One 3D icon per kind of task (Scenario) — on the path, in the list, on the task's own screen. */
export const KIND_ART: Record<TaskKind, string> = { video, quiz, exercice, defi }

/** وائل's walk, 4 frames facing LEFT, one shared canvas (277 × 400, the feet at 98.8 % of the height). */
export const WALK = [walk1, walk2, walk3, walk4]
