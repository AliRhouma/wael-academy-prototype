import { useState } from "react"
import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import type { Task } from "./content"
import { TaskFrame, TaskResult, starsFor } from "./TaskFrame"
import { Verdict } from "./parts"

/**
 * A quiz: one question at a time, the answer explained at once. A question you miss comes back at the end —
 * the task is over when everything is right, so passing always means you know it.
 */
export function QuizTask({ task, stage, onBack, onDone }: { task: Extract<Task, { kind: "quiz" | "defi" }>; stage: number; onBack: () => void; onDone: (stars: number) => void }) {
  const total = task.questions.length
  const [queue, setQueue] = useState(() => task.questions.map((_, i) => i))
  const [picked, setPicked] = useState<number | null>(null)
  const [errors, setErrors] = useState(0)
  const [missed, setMissed] = useState<number[]>([])
  const right = total - queue.length
  const q = task.questions[queue[0]]

  if (!q)
    return (
      <TaskResult
        task={task}
        stage={stage}
        stars={starsFor(errors)}
        errors={errors}
        onNext={() => onDone(starsFor(errors))}
        onRetry={() => {
          setQueue(task.questions.map((_, i) => i))
          setErrors(0)
          setMissed([])
        }}
      />
    )

  const ok = picked === q.answer
  const answer = (i: number) => {
    if (picked !== null) return
    setPicked(i)
    if (i === q.answer) sfx("success")
    else {
      sfx("error")
      setErrors((n) => n + 1)
      setMissed((m) => [...m, queue[0]])
    }
  }
  const next = () => {
    setQueue(ok ? queue.slice(1) : [...queue.slice(1), queue[0]])
    setPicked(null)
  }
  const again = missed.includes(queue[0])
  return (
    <TaskFrame
      task={task}
      stage={stage}
      total={total}
      done={right + (picked !== null && ok ? 1 : 0)}
      pose={picked === null ? "think" : ok ? "cheer" : "hmm"}
      say={picked === null ? (again ? "السؤال هذا رجع! توّا تعرفو." : task.kind === "defi" ? "ركّز، تحدّي المرحلة!" : "خوذ وقتك واختار.") : ok ? "صحيح! برافو عليك." : "موش مشكل، يرجعلك في الآخر."}
      onBack={onBack}
    >
      <h2 key={`${queue[0]}-${errors}`} lang="fr" className="flex min-h-0 flex-1 items-center justify-center text-balance px-2 text-center text-[calc(10.4px*var(--ts))] font-black leading-snug motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-right-4">
        {q.q}
      </h2>
      <ol lang="fr" className="grid shrink-0 grid-cols-2 gap-2">
        {q.choices.map((c, i) => {
          const state = picked === null ? "idle" : i === q.answer ? "right" : i === picked ? "wrong" : "off"
          return (
            <li key={c}>
              <button
                type="button"
                disabled={picked !== null}
                onClick={() => answer(i)}
                className={cn(
                  "flex h-full min-h-13 w-full items-center gap-2.5 rounded-[14px] border-2 border-[#172e5b] px-2.5 py-1.5 text-start text-[calc(8.4px*var(--ts))] font-black leading-tight shadow-[inset_0_3px_0_rgb(255_255_255/.55)] transition-[transform,opacity] active:scale-95",
                  state === "idle" && "bg-white text-[#172e5b] hover:bg-[#e6f6f8]", // #e6f6f8 — teal at 10 %
                  state === "right" && "bg-[linear-gradient(#d4f36b,#8cc614_65%)] text-[#172e5b]",
                  state === "wrong" && "bg-[linear-gradient(#ff8a7a,#e0584a_60%)] text-[#172e5b] motion-safe:animate-[game-shake_320ms_ease-in-out]",
                  state === "off" && "bg-white text-[#172e5b] opacity-45",
                )}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)]">
                  {state === "right" ? <Check className="size-5" strokeWidth={4} /> : state === "wrong" ? <X className="size-5" strokeWidth={4} /> : "ABCD"[i]}
                </span>
                {c}
              </button>
            </li>
          )
        })}
      </ol>
      {picked === null ? (
        <p dir="rtl" className="grid h-[52px] shrink-0 place-items-center text-[calc(7.4px*var(--ts))] font-bold text-[#586989]">
          سؤال {right + 1} من {total}
        </p>
      ) : (
        <Verdict ok={ok} action={ok && queue.length === 1 ? "كمّلت" : "الجاية"} onNext={next}>
          {q.explain}
        </Verdict>
      )}
    </TaskFrame>
  )
}
