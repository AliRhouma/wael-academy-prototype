import { create } from "zustand"

/**
 * Where the student moved their subject towers, per programme (a 2 × 2 tower
 * in one filière is a 1 × 1 in another, so positions never leak across).
 * In memory only, like the rest of the prototype — a refresh puts every tower
 * back in its slot. Kept in a store (not page state) so the game app's town
 * remembers it when you leave and come back.
 */
export type Spot = { x: number; y: number }

interface TownEdits {
  moved: Record<string, Record<string, Spot>>
  move: (year: string, id: string, spot: Spot) => void
  /** Back to its slot. */
  unmove: (year: string, id: string) => void
}

export const useTownEdits = create<TownEdits>()((set) => ({
  moved: {},
  move: (year, id, spot) => set((s) => ({ moved: { ...s.moved, [year]: { ...s.moved[year], [id]: spot } } })),
  unmove: (year, id) =>
    set((s) => {
      const rest = { ...s.moved[year] }
      delete rest[id]
      return { moved: { ...s.moved, [year]: rest } }
    }),
}))
