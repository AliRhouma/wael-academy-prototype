import { create } from "zustand"

/**
 * The game's profile when nobody is signed in (the demo « علي »): the fields the profile window shows and
 * edits. In memory only, like every store of the prototype — a signed-in student edits their own account
 * (`useData().updateUser`) instead.
 */
export interface GameProfile {
  name: string
  phone?: string
  email?: string
  school?: string
  city?: string
  town?: string
}

export const useGuestProfile = create<{ profile: GameProfile; save: (p: GameProfile) => void }>()((set) => ({
  profile: { name: "علي" },
  save: (profile) => set({ profile }),
}))
