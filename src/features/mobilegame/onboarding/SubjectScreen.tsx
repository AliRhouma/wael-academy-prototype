import { useEffect, useState, type CSSProperties } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Clock3, DoorOpen, Gamepad2, Lock, Swords } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { TowerCrop, towerArt } from "./art3d"
import { usePlatformUi } from "../platformUi"
import { FlowScreen, STEPS, Tag, WaelAside, tileClass, usePlatformCorners } from "./parts"
import { matieresOf, quizFor, towerOf, useOnboarding, yearById, yearLabel } from "./flow"

/**
 * « اختار برجك » — the subject step is the student's town: one tower per exam
 * subject of their programme, in their OLD level-0 look (none is unlocked yet),
 * in a strip under the thumb. Tapping a tower stands it beside وائل (world.tsx).
 *
 * « دخول » doesn't let you in: the tower is locked — it shakes, its padlock
 * pops, وائل says 3 right answers open it, and the button becomes
 * « يلّا نتحدّاو ». The challenge plays in front of the locked tower; 3/3 opens
 * the door and the result is shown INSIDE it (ResultScreen + EnterTower).
 */
export default function SubjectScreen() {
  const navigate = useNavigate()
  const ui = usePlatformUi()
  const { card } = usePlatformCorners()
  const { yearId, subject, setSubject, knock } = useOnboarding()
  const year = yearById(yearId)
  // the student's exam subjects (programme.json); a matière without a 3-question challenge would be
  // left out — today every one has at least a generic set (onboarding-quiz.json)
  const all = matieresOf(yearId)
  const playable = all.filter((m) => quizFor(yearId, m.name).length === 3)
  const matieres = playable.length ? playable : all

  // Landed here without a level (a deep link, a refresh): go and pick one.
  useEffect(() => {
    if (!year) navigate("/mobilegame/niveau", { replace: true })
  }, [year, navigate])

  const picked = matieres.find((m) => m.name === subject) ?? null
  const ready = !!picked && quizFor(yearId, picked.name).length === 3
  // « دخول » was pressed on THIS tower: it's locked, the way in is the challenge
  const [askedFor, setAskedFor] = useState<string | null>(null)
  const asked = !!picked && askedFor === picked.name

  const knockDoor = () => {
    if (!picked) return
    knock()
    sfx("lock")
    setAskedFor(picked.name)
  }

  const say = !picked
    ? "اختار برج من مدينتك — كل برج مادة من البرنامج متاعك."
    : asked
      ? `برج ${picked.label} مسكّر! جاوب صحيح على 3 أسئلة وتتحلّلك البيبان.`
      : `برج ${picked.label}! تحبّ تدخلو؟`

  return (
    <FlowScreen
      step={STEPS.subject}
      back="/mobilegame/niveau"
      aside={<WaelAside say={say} tone={picked ? "yay" : "calm"} pose={!picked ? "curious" : asked ? "hmm" : "present"} poses={["curious", "present", "hmm"]} />}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-2 ps-2">
        <div className="flex items-center gap-2">
          <h1 className="text-[calc(14px*var(--ts))] font-black leading-tight text-white">اختار برجك</h1>
          <Tag>{yearLabel(year)}</Tag>
          <span className="text-[calc(7.5px*var(--ts))] font-bold text-white/60">
            <bdi dir="ltr">{matieres.length}</bdi> أبراج · كلّهم مسكّرين
          </span>
        </div>

        {/* the town's towers, old and locked — a strip under the thumb, scrolls sideways */}
        <div
          role="radiogroup"
          aria-label="البرج"
          className="deal flex min-h-0 flex-1 snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain px-0.5 pt-1 pb-1.5 [scrollbar-width:none]"
        >
          {matieres.map((m, i) => {
            const on = m.name === subject
            return (
              <button
                key={m.name}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={`برج ${m.label} — معامل ${m.coef} — مسكّر`}
                data-uisfx="select"
                onClick={() => setSubject(m.name)}
                style={{ "--i": i } as CSSProperties}
                className={cn(tileClass(on, card), "group w-[5.4rem] shrink-0 snap-start justify-end gap-1 px-1 pt-5 pb-1.5")}
              >
                <span className="absolute start-1.5 top-1.5 rounded-full bg-v2-ink/10 px-1.5 text-[calc(6.5px*var(--ts))] font-extrabold tabular-nums">
                  ×<bdi dir="ltr">{m.coef}</bdi>
                </span>
                <Lock className="absolute end-1.5 top-1.5 size-3.5 opacity-55" strokeWidth={2.6} aria-hidden />
                <TowerCrop
                  src={towerArt(towerOf(m.name), true)}
                  className="min-h-0 w-full flex-1 transition-transform duration-200 ease-[cubic-bezier(.34,1.56,.64,1)] group-active:scale-y-[.94] group-aria-checked:-translate-y-0.5 group-aria-checked:scale-[1.06]"
                />
                <span className="line-clamp-1 text-[calc(7.5px*var(--ts))] font-extrabold leading-tight">{m.label}</span>
              </button>
            )
          })}
        </div>

        <div className={cn("flex shrink-0 items-center gap-3 border-2 border-white/15 bg-[#0b2d3a]/85 p-2 ps-3", card)}>
          {picked ? (
            <p className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 text-[calc(7.5px*var(--ts))] font-bold text-white">
              <span className="truncate">برج {picked.label} · معامل <bdi dir="ltr">{picked.coef}</bdi></span>
              {asked ? (
                <span className="inline-flex items-center gap-1 text-v2-cta">
                  <Lock className="size-3.5" strokeWidth={2.4} /> مفتاحو: <bdi dir="ltr">3/3</bdi>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-white/65">
                  <Lock className="size-3.5" strokeWidth={2.2} /> مسكّر
                </span>
              )}
              {asked && (
                <>
                  <span className="inline-flex items-center gap-1 text-white/65">
                    <Gamepad2 className="size-3.5" strokeWidth={2.2} /> <bdi dir="ltr">3</bdi> أسئلة
                  </span>
                  <span className="inline-flex items-center gap-1 text-white/65">
                    <Clock3 className="size-3.5" strokeWidth={2.2} /> دقيقة
                  </span>
                </>
              )}
            </p>
          ) : (
            <p className="flex-1 text-[calc(7.5px*var(--ts))] text-white/70">اختار برج، ووائل يوقف بحذاه.</p>
          )}
          {!picked ? (
            <span aria-disabled className={cn(ui.cta, "shrink-0 cursor-default gap-1.5 text-[calc(9.5px*var(--ts))] opacity-50 shadow-none")}>
              <DoorOpen className="size-4" /> دخول
            </span>
          ) : !asked ? (
            <button type="button" onClick={knockDoor} className={cn(ui.cta, "shrink-0 gap-1.5 text-[calc(9.5px*var(--ts))]")}>
              <DoorOpen className="size-4" /> دخول
            </button>
          ) : ready ? (
            <Link
              viewTransition
              to="/mobilegame/defi"
              data-uisfx="start"
              className={cn(ui.cta, "shrink-0 gap-1.5 text-[calc(9.5px*var(--ts))] motion-safe:animate-[game-pop_320ms_cubic-bezier(.34,1.56,.64,1)_both]")}
            >
              <Swords className="size-4" /> يلّا نتحدّاو
            </Link>
          ) : (
            <span aria-disabled className={cn(ui.cta, "shrink-0 cursor-default text-[calc(9.5px*var(--ts))] opacity-50 shadow-none")}>
              يلّا نتحدّاو
            </span>
          )}
        </div>
      </div>
    </FlowScreen>
  )
}
