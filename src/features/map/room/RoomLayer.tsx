import { useState } from "react"
import { useAuth } from "@/stores/useAuth"
import { sfx } from "@/features/student-v2/sound"
import { CloudGate } from "../CloudGate"
import { useGuestProfile } from "../guestProfile"
import { RoomLobby } from "./RoomLobby"
import { useRoom } from "./roomStore"
import { StudyRoom } from "./StudyRoom"
import "./room.css"

/** The study rooms over the town: the popup, the clouds, the room. Reopened with a room still on, it lands in it. */
export function RoomLayer({ yearId, onSay, onClose }: { yearId: string; onSay: (t: string) => void; onClose: () => void }) {
  const has = useRoom((s) => !!s.room)
  const [inside, setInside] = useState(has)
  const [gate, setGate] = useState(false)
  const user = useAuth((s) => s.currentUser)
  const guest = useGuestProfile((s) => s.profile.name)
  const myName = (user?.name ?? guest).split(" ")[0]

  return (
    <>
      {inside && has ? (
        <StudyRoom
          myName={myName}
          yearId={yearId}
          onSay={onSay}
          onBack={onClose}
          onLeave={() => {
            useRoom.getState().leave()
            sfx("disconnect")
            onSay("خرجت من الروم. الكود متاعها مازال يخدم")
            onClose()
          }}
        />
      ) : (
        <RoomLobby myName={myName} onEnter={() => setGate(true)} onClose={onClose} />
      )}
      {gate && <CloudGate onCovered={() => setInside(true)} onDone={() => setGate(false)} />}
    </>
  )
}
