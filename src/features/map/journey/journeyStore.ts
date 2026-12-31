import { create } from "zustand"
import { useTownDecor } from "../townDecor"
import type { Task } from "./content"

/**
 * Where the student is in each chapter's journey. In memory only, like the rest of the prototype. The points go
 * to the town's HUD bar, a stage's chest pays Wael coins into the shop's purse — what you learn builds the town.
 */
export const CHEST_COINS = 200
/** The HUD's points before any journey (the prototype's student). */
export const BASE_POINTS = 340

/** Watching is worth 10; the rest is worth what you proved: 10 per star. */
export const pointsFor = (kind: Task["kind"], stars: number) => (kind === "video" ? 10 : stars * 10)

interface JourneyState {
  /** chapterId → taskId → stars (1–3; a watched video is 3) */
  done: Record<string, Record<string, number>>
  /** chapterId → the welcome was seen: next time you land straight on the path */
  started: Record<string, boolean>
  /** chapterId → stages whose chest was opened */
  chests: Record<string, number[]>
  points: number
  start: (chapterId: string) => void
  /** Keeps the best result; returns the points won (0 when a replay didn't beat it). */
  finish: (chapterId: string, task: Task, stars: number) => number
  openChest: (chapterId: string, stage: number) => void
  /** Demo link (`?etape=n`): the first n tasks already done. */
  seed: (chapterId: string, tasks: Task[]) => void
}

export const useJourney = create<JourneyState>()((set, get) => ({
  done: {},
  started: {},
  chests: {},
  points: BASE_POINTS,
  start: (id) => set((s) => ({ started: { ...s.started, [id]: true } })),
  finish: (id, task, stars) => {
    const before = get().done[id]?.[task.id] ?? 0
    const won = Math.max(0, pointsFor(task.kind, stars) - (before ? pointsFor(task.kind, before) : 0))
    set((s) => ({ points: s.points + won, done: { ...s.done, [id]: { ...s.done[id], [task.id]: Math.max(before, stars) } } }))
    return won
  },
  openChest: (id, stage) => {
    if (get().chests[id]?.includes(stage)) return
    set((s) => ({ chests: { ...s.chests, [id]: [...(s.chests[id] ?? []), stage] } }))
    useTownDecor.setState((s) => ({ coins: s.coins + CHEST_COINS }))
  },
  seed: (id, tasks) =>
    set((s) => ({
      started: { ...s.started, [id]: true },
      done: { ...s.done, [id]: Object.fromEntries(tasks.map((t, i) => [t.id, t.kind === "video" ? 3 : 3 - (i % 2)])) },
      chests: { ...s.chests, [id]: Array.from({ length: Math.floor(tasks.length / 4) }, (_, i) => i) },
    })),
}))
