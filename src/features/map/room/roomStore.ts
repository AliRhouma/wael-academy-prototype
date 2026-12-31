import { create } from "zustand"
import type { RoomDoc } from "./roomDocs"
import youssef from "@/assets/room/youssef.webp"
import sarra from "@/assets/room/sarra.webp"
import mariem from "@/assets/room/mariem.webp"
import skander from "@/assets/room/skander.webp"

/**
 * The study room the student is in (« روم القراية »). In memory only, like the rest of the prototype: there is no
 * server, so the friends are played by the app (`useFriends` in `StudyRoom`) and voice is shown, not carried.
 */
export interface Friend {
  id: string
  name: string
  /** the feminine form, for « دخلت » / « دخل » */
  f?: true
  art: string
  /** their pen's colour */
  ink: string
}

export const FRIENDS: Friend[] = [
  { id: "youssef", name: "يوسف", art: youssef, ink: "#e0584a" },
  { id: "sarra", name: "سارة", f: true, art: sarra, ink: "#8a4fd0" },
  { id: "mariem", name: "مريم", f: true, art: mariem, ink: "#4f8a10" },
  { id: "skander", name: "إسكندر", art: skander, ink: "#c96a00" },
]
export const FRIEND = new Map(FRIENDS.map((f) => [f.id, f]))
export const MAX_FRIENDS = 4

export interface RoomMessage {
  id: string
  /** "me", a friend's id, or "room" for « يوسف دخل للروم » */
  by: string
  text: string
  at: string
}
export interface Stroke {
  by: string
  ink: string
  /** on the 1000 × 1414 sheet */
  pts: [number, number][]
}
export interface Room {
  code: string
  name: string
  mine: boolean
  members: string[]
  /** invited, on their way in */
  coming: string[]
  messages: RoomMessage[]
  docId: string | null
  page: number
  /** `${docId}:${page}` → what was drawn on it */
  strokes: Record<string, Stroke[]>
  /** hints already played, so a friend never circles the same thing twice */
  hinted: string[]
}

const msg = (by: string, text: string): RoomMessage => ({ id: crypto.randomUUID(), by, text, at: new Date().toISOString() })
// no 0/O, 1/I/L: a code read aloud or typed from a paper is never ambiguous
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
const newCode = () => Array.from({ length: 5 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("")

/** Rooms friends already opened: their codes work in « ادخل بالكود ». */
export const OPEN_ROOMS = [
  { code: "K7M4P", name: "نراجعو الفيزياء", host: "youssef", members: ["youssef", "sarra"], docId: "serie-condensateur", hello: "عسلامة! هانا بدينا في السيري متاع الكوندونساتور" },
  { code: "R9T2B", name: "روم مريم", host: "mariem", members: ["mariem"], docId: "serie-suites", hello: "مرحبا بيك! نخدمو في السويت" },
]

interface RoomState {
  room: Room | null
  /** rooms you left: their code still opens them */
  left: Record<string, Room>
  /** photos added from the phone, as documents */
  own: RoomDoc[]
  createRoom: (name: string) => void
  /** false when no room has this code */
  join: (code: string) => boolean
  leave: () => void
  invite: (id: string) => void
  arrive: (id: string) => void
  say: (by: string, text: string) => void
  openDoc: (id: string) => void
  setPage: (page: number) => void
  draw: (s: Stroke) => void
  undo: () => void
  hintDone: (id: string) => void
  addOwn: (d: RoomDoc) => void
}

export const useRoom = create<RoomState>()((set, get) => {
  const patch = (f: (r: Room) => Partial<Room>) => set((s) => (s.room ? { room: { ...s.room, ...f(s.room) } } : s))
  return {
    room: null,
    left: {},
    own: [],
    createRoom: (name) => set({ room: { code: newCode(), name, mine: true, members: [], coming: [], messages: [msg("room", "الروم حاضرة")], docId: null, page: 0, strokes: {}, hinted: [] } }),
    join: (raw) => {
      const code = raw.trim().toUpperCase()
      const back = get().left[code]
      if (back) {
        set({ room: { ...back, messages: [...back.messages, msg("room", "رجعت للروم")] } })
        return true
      }
      const o = OPEN_ROOMS.find((r) => r.code === code)
      if (!o) return false
      set({
        room: { code, name: o.name, mine: false, members: [...o.members], coming: [], messages: [msg("room", "دخلت للروم"), msg(o.host, o.hello)], docId: o.docId, page: 0, strokes: {}, hinted: [] },
      })
      return true
    },
    leave: () => set((s) => (s.room ? { room: null, left: { ...s.left, [s.room.code]: { ...s.room, coming: [] } } } : s)),
    invite: (id) => patch((r) => (r.members.includes(id) || r.coming.includes(id) ? {} : { coming: [...r.coming, id] })),
    arrive: (id) =>
      patch((r) => {
        const f = FRIEND.get(id)
        if (!f || !r.coming.includes(id)) return {}
        return { coming: r.coming.filter((x) => x !== id), members: [...r.members, id], messages: [...r.messages, msg("room", `${f.name} ${f.f ? "دخلت" : "دخل"} للروم`)] }
      }),
    say: (by, text) => patch((r) => ({ messages: [...r.messages, msg(by, text)] })),
    openDoc: (id) => patch(() => ({ docId: id, page: 0 })),
    setPage: (page) => patch(() => ({ page })),
    draw: (s) =>
      patch((r) => {
        const k = `${r.docId}:${r.page}`
        return { strokes: { ...r.strokes, [k]: [...(r.strokes[k] ?? []), s] } }
      }),
    // takes back MY last stroke only, never a friend's
    undo: () =>
      patch((r) => {
        const k = `${r.docId}:${r.page}`
        const list = r.strokes[k] ?? []
        const i = list.map((s) => s.by).lastIndexOf("me")
        return i < 0 ? {} : { strokes: { ...r.strokes, [k]: list.filter((_, j) => j !== i) } }
      }),
    hintDone: (id) => patch((r) => ({ hinted: [...r.hinted, id] })),
    addOwn: (d) => set((s) => ({ own: [d, ...s.own] })),
  }
})
