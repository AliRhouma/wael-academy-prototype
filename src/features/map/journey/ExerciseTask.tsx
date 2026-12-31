import { useMemo, useState } from "react"
import { Delete, Lightbulb } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import type { Step, Task } from "./content"
import { TaskFrame, TaskResult, starsFor } from "./TaskFrame"
import { Verdict, gold } from "./parts"

type StepProps<T extends Step["type"]> = { step: Extract<Step, { type: T }>; solved: boolean; onRight: () => void; onWrong: () => void }
const piece =
  "rounded-[12px] border-2 border-[#172e5b] font-black shadow-[inset_0_3px_0_rgb(255_255_255/.55)] transition-[transform,background-color,opacity] active:scale-95"
/** The same shuffle every time (a demo must not surprise), never the solved order. */
const mix = <T,>(xs: T[]) => xs.map((x, i) => ({ x, k: (i * 7 + 3) % (xs.length + 1) })).sort((a, b) => a.k - b.k).map((o) => o.x)

/**
 * An exercise done on the spot, with the hands: pair, order, type a result, turn a line, fill a tank. A wrong try
 * costs a star and opens the hint; after two, the method can be shown — nobody stays stuck.
 */
export function ExerciseTask({ task, stage, onBack, onDone }: { task: Extract<Task, { kind: "exercice" }>; stage: number; onBack: () => void; onDone: (stars: number) => void }) {
  const [i, setI] = useState(0)
  const [errors, setErrors] = useState(0)
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState(false)
  const [solved, setSolved] = useState(false)
  const [shown, setShown] = useState(false)
  const [round, setRound] = useState(0)
  const step = task.steps[i]
  const clear = () => {
    setTries(0)
    setHint(false)
    setSolved(false)
    setShown(false)
  }
  if (!step)
    return (
      <TaskResult
        task={task}
        stage={stage}
        stars={starsFor(errors)}
        errors={errors}
        onNext={() => onDone(starsFor(errors))}
        onRetry={() => {
          clear()
          setErrors(0)
          setRound(round + 1)
          setI(0)
        }}
      />
    )
  const props = {
    solved: solved || shown,
    onRight: () => {
      sfx("success")
      setSolved(true)
    },
    onWrong: () => {
      sfx("error")
      setErrors((n) => n + 1)
      setTries((n) => n + 1)
      setHint(true)
    },
  }
  const key = `${round}-${i}`
  const explain = "explain" in step ? step.explain : "Chaque grandeur a retrouvé son unité."
  return (
    <TaskFrame
      task={task}
      stage={stage}
      total={task.steps.length}
      done={i + (solved ? 1 : 0)}
      pose={solved ? "cheer" : tries ? "hmm" : "present"}
      say={solved ? "هكّا بالضبط!" : shown ? "شوف الطريقة، وعاودها وحدك." : tries ? "قريب! شوف التلميح." : "جرّب بيدك، نا معاك."}
      onBack={onBack}
    >
      <h2 lang="fr" className="shrink-0 text-center text-[calc(9px*var(--ts))] font-black leading-snug">
        {step.prompt}
      </h2>
      <div lang="fr" className="flex min-h-0 flex-1 items-center justify-center">
        {step.type === "match" && <Match key={key} step={step} {...props} />}
        {step.type === "order" && <Order key={key} step={step} {...props} />}
        {step.type === "number" && <NumberStep key={key} step={step} {...props} />}
        {step.type === "slope" && <Slope key={key} step={step} {...props} />}
        {step.type === "energy" && <Energy key={key} step={step} {...props} />}
      </div>
      {solved || shown ? (
        <Verdict
          ok={solved}
          action={i === task.steps.length - 1 ? "كمّلت" : "الجاية"}
          onNext={() => {
            clear()
            setI(i + 1)
          }}
        >
          {explain}
        </Verdict>
      ) : (
        <div className="flex h-11 shrink-0 items-center gap-2">
          {hint ? (
            <p lang="fr" className="flex min-w-0 flex-1 items-center gap-2 rounded-[12px] bg-[#fff0bd] px-3 py-1.5 text-[calc(7.6px*var(--ts))] font-bold leading-snug motion-safe:animate-[game-rise_220ms_ease-out_both]">
              {/* #fff0bd — the gold at 30 % on white: a hint, never an error */}
              <Lightbulb className="size-5 shrink-0 text-[#c98a00]" strokeWidth={2.6} aria-hidden />
              {step.hint}
            </p>
          ) : (
            <button type="button" data-uisfx="expand" onClick={() => setHint(true)} className="inline-flex h-11 items-center gap-1.5 px-2 text-[calc(8px*var(--ts))] font-black text-[#036b7a] active:scale-95">
              <Lightbulb className="size-5" strokeWidth={2.6} /> تلميح
            </button>
          )}
          {tries >= 2 && (
            <button type="button" data-uisfx="expand" onClick={() => setShown(true)} className="h-11 shrink-0 px-2 text-[calc(8px*var(--ts))] font-black text-[#036b7a] underline underline-offset-4 active:scale-95">
              وريني الحلّ
            </button>
          )}
        </div>
      )}
    </TaskFrame>
  )
}

/** Tap one on each side. */
function Match({ step, onRight, onWrong }: StepProps<"match">) {
  const rights = useMemo(() => mix(step.pairs.map((p) => p[1])), [step])
  const [l, setL] = useState<string | null>(null)
  const [r, setR] = useState<string | null>(null)
  const [ok, setOk] = useState<string[]>([])
  const [bad, setBad] = useState(false)
  const check = (a: string | null, b: string | null) => {
    setL(a)
    setR(b)
    if (!a || !b) return void sfx("select")
    if (step.pairs.some(([x, y]) => x === a && y === b)) {
      const next = [...ok, a, b]
      setOk(next)
      setL(null)
      setR(null)
      if (next.length === step.pairs.length * 2) onRight()
      else sfx("check")
    } else {
      setBad(true)
      onWrong()
      window.setTimeout(() => {
        setBad(false)
        setL(null)
        setR(null)
      }, 420)
    }
  }
  const cell = (t: string, on: boolean, tap: () => void) => {
    const n = ok.includes(t) ? step.pairs.findIndex((p) => p.includes(t)) + 1 : 0
    return (
      <button
        key={t}
        type="button"
        disabled={!!n || bad}
        onClick={tap}
        className={cn(piece, "flex h-11 items-center justify-between gap-2 px-3 text-[calc(8.4px*var(--ts))]", n ? "bg-[#c9ffb8]" : on ? (bad ? "bg-[#ff8a7a] motion-safe:animate-[game-shake_320ms_ease-in-out]" : "bg-[#ffe27a]") : "bg-white")}
      >
        {t}
        {n > 0 && <span className="grid size-6 place-items-center rounded-full border-2 border-[#172e5b] bg-[#8aff6b] text-[calc(7px*var(--ts))]">{n}</span>}
      </button>
    )
  }
  return (
    <div className="grid w-full max-w-[480px] grid-cols-2 gap-x-8 gap-y-2">
      <div className="grid gap-2">{step.pairs.map(([a]) => cell(a, l === a, () => check(a, r)))}</div>
      <div className="grid gap-2">{rights.map((b) => cell(b, r === b, () => check(l, b)))}</div>
    </div>
  )
}

/** Tap the lines in their order; a tap on a placed line takes it back. */
function Order({ step, solved, onRight, onWrong }: StepProps<"order">) {
  const pool = useMemo(() => mix(step.items), [step])
  const [mine, setMine] = useState<string[]>([])
  const line = solved ? step.items : mine
  const add = (t: string) => {
    const next = [...mine, t]
    if (step.items[next.length - 1] !== t) return onWrong()
    setMine(next)
    if (next.length === step.items.length) onRight()
    else sfx("select")
  }
  return (
    <div className="grid h-full w-full grid-cols-2 items-center gap-3">
      <ol className="grid gap-1.5">
        {step.items.map((_, i) => (
          <li key={i} className={cn("flex h-9 items-center gap-2 rounded-[10px] border-2 px-2 text-[calc(8px*var(--ts))] font-black", line[i] ? "border-[#172e5b] bg-[#c9ffb8] motion-safe:animate-[game-pop_240ms_ease-out_both]" : "border-dashed border-[#172e5b]/35 bg-white/50")}>
            <span className="text-[#586989]">{i + 1}</span>
            {line[i]}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap content-center gap-2">
        {pool.map((t) => (
          <button key={t} type="button" disabled={line.includes(t)} onClick={() => add(t)} className={cn(piece, "h-11 bg-white px-3 text-[calc(8px*var(--ts))] disabled:opacity-25")}>
            {t}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The data on the left, a keypad on the right. */
function NumberStep({ step, solved, onRight, onWrong }: StepProps<"number">) {
  const [v, setV] = useState("")
  const fr = (n: number) => String(n).replace(".", ",").replace("-", "−")
  const press = (k: string) => {
    if (k === "⌫") setV(v.slice(0, -1))
    else if (k === "−") setV(v.startsWith("−") ? v.slice(1) : `−${v}`)
    else if (k === "," ? !v.includes(",") && v.replace("−", "") !== "" : v.length < 7) setV(v + k)
  }
  const check = () => {
    const n = Number(v.replace(",", ".").replace("−", "-"))
    if (Math.abs(n - step.answer) < 1e-6) return onRight()
    onWrong()
    setV("")
  }
  return (
    <div className="flex w-full max-w-[520px] items-center justify-center gap-5">
      <div className="flex min-w-0 flex-1 flex-col items-center gap-3">
        <div className="flex flex-wrap justify-center gap-1.5">
          {step.given?.map((g) => (
            <span key={g} className="rounded-[10px] bg-[#e0f3f6] px-2.5 py-1 text-[calc(8.6px*var(--ts))] font-black">{g}</span> // #e0f3f6 — teal at 12 %
          ))}
        </div>
        <p className="flex items-center gap-2 text-[calc(11px*var(--ts))] font-black">
          {step.label}
          <output className={cn("grid h-12 min-w-24 place-items-center rounded-[12px] border-2 border-[#172e5b] px-3 tabular-nums", solved ? "bg-[#c9ffb8]" : "bg-white")}>
            {solved ? fr(step.answer) : v || <span className="text-[#172e5b]/25">?</span>}
          </output>
          {step.unit}
        </p>
      </div>
      <div className={cn("grid w-[196px] shrink-0 grid-cols-4 gap-1.5", solved && "pointer-events-none opacity-40")}>
        {["1", "2", "3", "⌫", "4", "5", "6", "−", "7", "8", "9", ","].map((k) => (
          <button key={k} type="button" data-uisfx="press" onClick={() => press(k)} aria-label={k === "⌫" ? "امسح" : k} className={cn(piece, "grid h-11 place-items-center text-[calc(10px*var(--ts))]", /\d/.test(k) ? "bg-white" : "bg-[#e0f3f6]")}>
            {k === "⌫" ? <Delete className="size-5" /> : k}
          </button>
        ))}
        <button type="button" data-uisfx="press" onClick={() => press("0")} className={cn(piece, "h-11 bg-white text-[calc(10px*var(--ts))]")}>
          0
        </button>
        <button type="button" disabled={!/\d/.test(v)} onClick={check} className={cn(gold, "col-span-3 h-11 px-2 disabled:opacity-45")}>
          ثبّت
        </button>
      </div>
    </div>
  )
}

/** Turn the line until it goes through the measures. */
function Slope({ step, solved, onRight, onWrong }: StepProps<"slope">) {
  const [v, setV] = useState(step.step)
  const slope = solved ? step.answer : v
  const W = 300
  const H = 168
  const tx = Math.max(...step.points.map((p) => p[0])) * 1.15
  const ty = Math.max(...step.points.map((p) => p[1])) * 1.25
  const X = (t: number) => 34 + (t / tx) * (W - 48)
  const Y = (u: number) => H - 24 - (u / ty) * (H - 40)
  const end = Math.min(tx, ty / slope)
  return (
    <div className="flex h-full w-full max-w-[560px] items-center justify-center gap-5">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full max-h-[200px] min-w-0 flex-1 rounded-[12px] border-2 border-[#172e5b] bg-white" role="img" aria-label="u en fonction de t">
        {step.points.map(([t, u]) => (
          <path key={t} d={`M${X(t)} ${H - 24}V${Y(u)}H34`} fill="none" stroke="#172e5b" strokeOpacity=".14" strokeDasharray="3 3" />
        ))}
        <path d={`M34 10V${H - 24}H${W - 8}`} fill="none" stroke="#172e5b" strokeWidth="2" />
        <line x1={X(0)} y1={Y(0)} x2={X(end)} y2={Y(slope * end)} stroke={solved ? "#5bb83c" : "#0491a5"} strokeWidth="4" strokeLinecap="round" />
        {step.points.map(([t, u]) => (
          <g key={t}>
            <circle cx={X(t)} cy={Y(u)} r="5.5" fill="#f5b301" stroke="#172e5b" strokeWidth="2" />
            <text x={X(t)} y={H - 10} textAnchor="middle" fontSize="11" fontWeight="800" fill="#172e5b">{t}</text>
            <text x={27} y={Y(u) + 4} textAnchor="end" fontSize="11" fontWeight="800" fill="#172e5b">{u}</text>
          </g>
        ))}
        <text x={W - 8} y={H - 30} textAnchor="end" fontSize="11" fontWeight="800" fill="#586989">{step.xLabel}</text>
        <text x={40} y={18} fontSize="11" fontWeight="800" fill="#586989">{step.yLabel}</text>
      </svg>
      <Dial value={slope} set={setV} min={step.step} max={step.max} step={step.step} label="pente" unit={step.unit} digits={2} solved={solved} check={() => (Math.abs(v - step.answer) < step.step / 2 ? onRight() : onWrong())} />
    </div>
  )
}

/** The voltage you set fills the capacitor's tank — with the SQUARE of u, which is the point. */
function Energy({ step, solved, onRight, onWrong }: StepProps<"energy">) {
  const [v, setV] = useState(4)
  const best = Math.sqrt((2 * step.target * 1000) / step.capacity)
  const u = solved ? best : v
  const e = (0.5 * step.capacity * u * u) / 1000
  const full = (0.5 * step.capacity * step.max * step.max) / 1000
  const pct = (x: number) => `${(x / full) * 100}%`
  return (
    <div className="flex h-full w-full max-w-[560px] items-center justify-center gap-8">
      <div className="relative h-full max-h-[190px] w-[150px] shrink-0">
        {/* the two legs and the can of a capacitor */}
        <div className="absolute inset-x-0 bottom-0 top-0 overflow-hidden rounded-[18px] border-[3px] border-[#172e5b] bg-white">
          <span className={cn("absolute inset-x-0 bottom-0 transition-[height] duration-300", solved ? "bg-[linear-gradient(#b8ff9e,#8aff6b)]" : "bg-[linear-gradient(#2fc4d6,#0491a5)]")} style={{ height: pct(e) }} />
          <span className="absolute inset-y-0 right-0 w-7 bg-[#172e5b]/12" aria-hidden />
        </div>
        <span className="absolute -inset-x-3 h-0 border-t-[3px] border-dashed border-[#e0584a]" style={{ bottom: pct(step.target) }} aria-hidden />
        <span className="absolute left-[calc(100%+14px)] -translate-y-1/2 whitespace-nowrap text-[calc(8.4px*var(--ts))] font-black text-[#c0392b]" style={{ top: `calc(100% - ${pct(step.target)})` }}>
          {step.target} mJ
        </span>
      </div>
      <Dial value={u} set={setV} min={1} max={step.max} step={1} label="u" unit="V" digits={0} solved={solved} check={() => (Math.abs(v - best) < 0.01 ? onRight() : onWrong())} />
    </div>
  )
}

function Dial({ value, set, min, max, step, label, unit, digits, solved, check }: { value: number; set: (n: number) => void; min: number; max: number; step: number; label: string; unit: string; digits: number; solved: boolean; check: () => void }) {
  return (
    <div className="ms-auto flex w-[190px] shrink-0 flex-col items-center gap-2">
      <p className="text-[calc(11px*var(--ts))] font-black tabular-nums">
        {label} = {value.toFixed(digits).replace(".", ",")} {unit}
      </p>
      <input
        type="range"
        aria-label={label}
        disabled={solved}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        onPointerUp={() => sfx("press")}
        className="jr-range w-full"
        style={{ "--at": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      />
      <button type="button" disabled={solved} onClick={check} className={cn(gold, "h-11 w-full disabled:opacity-45")}>
        ثبّت
      </button>
    </div>
  )
}
