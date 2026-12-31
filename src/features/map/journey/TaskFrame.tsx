import type { ReactNode } from "react"
import { sfx } from "@/features/student-v2/sound"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Wael3D, type WaelPose } from "@/features/game/shared/Wael3D"
import { GameBurst } from "@/features/mobilegame/onboarding/parts"
import { WaelDialogue } from "../towerDoors"
import starIcon from "@/assets/hud/star.webp"
import { KIND_ART, islandArt } from "./art"
import { pointsFor } from "./journeyStore"
import type { Task } from "./content"
import { BackButton, Segments, Stars, lime, panel } from "./parts"

/**
 * One screen for every task you DO (quiz, exercise, challenge): the island you are on behind, back at the top
 * LEFT, the task's bar beside it, وائل on the left reacting to each answer, the work on a cream sheet on the right.
 */
export function TaskFrame({ task, stage, total, done, pose, say, onBack, children }: { task: Task; stage: number; total: number; done: number; pose: WaelPose; say: string; onBack: () => void; children: ReactNode }) {
  return (
    <div
      dir="ltr"
      className="absolute inset-0 z-30 flex flex-col gap-2 overflow-hidden bg-[linear-gradient(#5bbfe6,#a9e0f2_60%,#fbf3e4)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-300"
      style={{ paddingTop: "calc(var(--gs-top) + 6px)", paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 12px)", paddingBottom: "calc(var(--gs-bottom) + 10px)" }}
    >
      <img src={islandArt(stage)} alt="" aria-hidden draggable={false} className="pointer-events-none absolute -left-[12%] top-[34%] w-[86%] max-w-none select-none opacity-90" />
      <header className="relative z-10 flex h-11 shrink-0 items-center gap-3">
        <BackButton onClick={onBack} label="رجوع للثنية" />
        <Segments total={total} done={done} />
        <p dir="rtl" className={cn(panel, "flex h-11 shrink-0 items-center gap-2 rounded-[14px] ps-1.5 pe-3 text-[calc(8.4px*var(--ts))] font-black")}>
          <img src={KIND_ART[task.kind]} alt="" className="size-8 select-none" draggable={false} />
          {task.title}
        </p>
      </header>
      <div className="relative flex min-h-0 flex-1 gap-3">
        {/* وائل: his line over his head, his feet on the island */}
        <aside className="pointer-events-none relative w-[25%] shrink-0">
          <Wael3D pose={pose} poses={["present", "think", "cheer", "hmm"]} className="absolute! bottom-0 left-1/2 h-[66%] -translate-x-1/2" />
          <div dir="rtl" className="absolute inset-x-0 bottom-[67%]">
            <WaelDialogue say={say} />
          </div>
        </aside>
        <section dir="ltr" className={cn(panel, "flex min-w-0 flex-1 flex-col gap-2 p-3")}>
          {children}
        </section>
      </div>
    </div>
  )
}

/** The end of a task: the stars land one by one, what they are worth, and back to the road. */
export function TaskResult({ task, stage, stars, errors, onNext, onRetry }: { task: Task; stage: number; stars: number; errors: number; onNext: () => void; onRetry: () => void }) {
  const [at, setAt] = useState(0)
  useEffect(() => {
    sfx("success")
    setAt(Date.now())
  }, [])
  return (
    <div dir="rtl" className="absolute inset-0 z-30 flex items-center justify-center gap-6 overflow-hidden bg-[linear-gradient(#5bbfe6,#a9e0f2_60%,#fbf3e4)] motion-safe:animate-in motion-safe:fade-in-0">
      <img src={islandArt(stage)} alt="" aria-hidden draggable={false} className="pointer-events-none absolute left-1/2 top-[30%] w-full max-w-none -translate-x-1/2 select-none" />
      <div className={cn(panel, "relative flex w-[min(380px,46%)] flex-col items-center gap-2 p-4 text-center motion-safe:animate-[game-pop_340ms_cubic-bezier(.34,1.56,.64,1)_both]")}>
        <GameBurst at={at} />
        <h2 className="text-[calc(13px*var(--ts))] font-black">{stars === 3 ? "ممتاز!" : stars === 2 ? "برافو!" : "كمّلتها!"}</h2>
        <Stars n={stars} animate className="size-14" />
        <p className="text-[calc(8px*var(--ts))] font-bold text-[#586989]">{errors ? `${errors === 1 ? "غلطة وحدة" : `${errors} غلطات`}، وصلّحتها.` : "من غير حتّى غلطة."}</p>
        <p dir="ltr" className="flex items-center gap-1.5 text-[calc(10px*var(--ts))] font-black">
          +{pointsFor(task.kind, stars)} <img src={starIcon} alt="" className="size-7" draggable={false} />
        </p>
        <div className="flex items-center gap-2">
          <button type="button" autoFocus data-uisfx="forward" onClick={onNext} className={lime}>
            كمّل الثنية
          </button>
          {stars < 3 && (
            <button type="button" data-uisfx="undo" onClick={onRetry} className="h-12 px-3 text-[calc(8.4px*var(--ts))] font-black text-[#036b7a] underline-offset-4 hover:underline active:scale-95">
              عاود
            </button>
          )}
        </div>
      </div>
      <Wael3D pose={stars === 3 ? "celebrate" : "cheer"} poses={["celebrate", "cheer"]} className="h-[68%]" />
    </div>
  )
}

export const starsFor = (errors: number) => (errors === 0 ? 3 : errors === 1 ? 2 : 1)
