import { useEffect, useState } from "react"
import { sfx } from "@/features/student-v2/sound"
import type { RoomDoc } from "./roomDocs"
import { FRIEND, useRoom } from "./roomStore"

const REPLIES = ["إيه، معاك.", "باهي، نكمّلو هكّة.", "استنّى نثبّت فيها 🤔", "صحيح! نتعدّاو للّي بعدو؟", "نجمت تعاودهالي مرّة أخرى؟", "يعطيك الصحّة 👏"]

/**
 * The friends, played by the app (there is no server in the prototype): they arrive after an invitation, say
 * hello, talk (the green ring), answer a message, and circle a question on the shared page.
 */
export function useFriends(doc: RoomDoc | null) {
  const code = useRoom((s) => s.room?.code)
  const coming = useRoom((s) => s.room?.coming.join() ?? "")
  const members = useRoom((s) => s.room?.members.join() ?? "")
  const page = useRoom((s) => s.room?.page ?? 0)
  const mineCount = useRoom((s) => s.room?.messages.filter((m) => m.by === "me").length ?? 0)
  const [seen, setSeen] = useState(mineCount)
  const [talking, setTalking] = useState<string | null>(null)
  const [typing, setTyping] = useState<string | null>(null)
  const [pointer, setPointer] = useState<{ x: number; y: number; name: string; ink: string } | null>(null)

  // an invited friend walks in
  useEffect(() => {
    if (!coming) return
    const id = coming.split(",")[0]
    const t = window.setTimeout(() => {
      sfx("connect")
      useRoom.getState().arrive(id)
      const r = useRoom.getState().room
      window.setTimeout(() => {
        if (useRoom.getState().room?.code !== r?.code) return
        const first = r?.members.length === 1
        useRoom.getState().say(id, r?.docId ? "عسلامة! هاني نشوف في الورقة 👀" : first ? "عسلامة! حطّ السيري خلّينا نبداو" : "أهلا بيكم الكل 👋")
      }, 1400)
    }, 2600)
    return () => window.clearTimeout(t)
  }, [coming, code])

  // somebody speaks, then a silence
  useEffect(() => {
    if (!members) return
    const ids = members.split(",")
    let t = 0
    const talk = () => {
      setTalking(ids[Math.floor(Math.random() * ids.length)])
      t = window.setTimeout(
        () => {
          setTalking(null)
          t = window.setTimeout(talk, 1500 + Math.random() * 2500)
        },
        1400 + Math.random() * 2200,
      )
    }
    t = window.setTimeout(talk, 1200)
    return () => {
      window.clearTimeout(t)
      setTalking(null)
    }
  }, [members])

  // an answer to my message
  useEffect(() => {
    if (mineCount <= seen || !members) return
    const ids = members.split(",")
    const id = ids[mineCount % ids.length]
    const a = window.setTimeout(() => setTyping(id), 700)
    const b = window.setTimeout(() => {
      setTyping(null)
      setSeen(mineCount)
      sfx("receive")
      useRoom.getState().say(id, REPLIES[(mineCount - 1) % REPLIES.length])
    }, 2600)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
      setTyping(null)
    }
  }, [mineCount, seen, members])

  // on the page their hint is about: the pointer comes, circles the question, says why
  const hint = doc?.hint
  const host = members.split(",")[0]
  useEffect(() => {
    const f = FRIEND.get(host)
    if (!doc || !hint || !f || page !== hint.page || useRoom.getState().room?.hinted.includes(doc.id)) return
    let raf = 0
    const t = window.setTimeout(() => {
      const start = performance.now()
      const pts: [number, number][] = []
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / 1500)
        const a = -2.6 + k * Math.PI * 2.08
        const p: [number, number] = [Math.round(hint.x + Math.cos(a) * hint.rx * (1 + k * 0.02)), Math.round(hint.y + Math.sin(a) * hint.ry * (1 + k * 0.08))]
        pts.push(p)
        setPointer({ x: p[0], y: p[1], name: f.name, ink: f.ink })
        if (k < 1) raf = requestAnimationFrame(step)
        else {
          const s = useRoom.getState()
          s.hintDone(doc.id)
          s.draw({ by: f.id, ink: f.ink, pts })
          s.say(f.id, hint.say)
        }
      }
      raf = requestAnimationFrame(step)
    }, 3200)
    return () => {
      window.clearTimeout(t)
      cancelAnimationFrame(raf)
      setPointer(null)
    }
  }, [doc, hint, host, page])

  return { talking, typing, pointer }
}
