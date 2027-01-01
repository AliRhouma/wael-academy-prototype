import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Check, ChevronLeft, Hammer, Sigma, X } from "lucide-react"
import waelCoin from "@/assets/ui/wael_coin.webp"
import tapArrow from "@/assets/ui/tap_arrow.webp"
import { cn } from "@/lib/utils"
import { useAuth } from "@/stores/useAuth"
import { mountSound, sfx } from "@/features/student-v2/sound"
import quizSeed from "@/data/seed/onboarding-quiz.json"
import { matiereOfTower, quizFor, useOnboarding } from "../onboarding/flow"
import { Wael3D, type WaelPose } from "@/features/game/shared/Wael3D"
import { TownMap, WORLDS, buildingAnchor } from "@/features/map/TownMap"
import { SPACES, SpaceLayer, flatMinScale } from "@/features/map/Space"
import { iso } from "@/features/map/iso"
import { DEFAULT_YEAR, FLAT_N, MAP_N, townFor } from "@/features/map/townLayout"
import { useCamera } from "@/features/map/useCamera"
import { towerArt } from "../onboarding/art3d"
import { GameBurst } from "../onboarding/parts"
import { usePlatformUi } from "../platformUi"
import { DIALOG_TIP, GameDialog } from "../GameDialog"
import "@/features/map/map.css"
import "@/features/game/shared/game.css"
import "./tutorial.css"

/**
 * The game's first launch, right after the loading screen picked the level —
 * a guided tour of THAT student's town, told by وائل (`/mobilegame/visite`).
 *
 * The real town (the same flat town in its forest as `/mobilegame/accueil`) is the
 * stage; a scripted camera and وائل's dialogue walk the newcomer through the
 * game's one loop — work on a subject → earn points → upgrade its tower:
 *
 *   hello  → « مرحبا بيك في وائل أكاديمي! »                     (the whole town)
 *   mine   → « كل تلميذ في وائل أكاديمي عندو مدينة خاصّة بيه! »  (the camera comes closer)
 *   mission→ « والتحدّي متاعك هو إنّك تبني مدينة أكبر وأقوى من مدن بقية التلامذة! »
 *   towers → the camera glides onto the OLD maths tower: « خلّينا نبدأو في بناء برج الرياضيات متاعك! »
 *   tap    → a bouncing arrow + a light ring: tap the maths tower
 *   card   → its card: level 0 → 1 needs 30 points, « طوّر » is locked, « العب واربح »
 *   play   → 3 maths questions, +10 per right answer, coins fly to the counter
 *   ready  → 30/30: « طوّر البرج » turns lime, the arrow points at it
 *   build  → the build: a timer, dust, a light beam, the tower is restored (l0 → l1 art)
 *   done   → وائل celebrates, « كمّل » → the account that keeps the town (or the town when signed in)
 *
 * The tower is maths when the programme has one, else its heaviest subject (Bac Lettres → arabe).
 *
 * The camera is scripted: the map doesn't pan or zoom by hand here, every tap
 * goes to the tutorial. No real engine — points and the level live in this
 * screen's state (a refresh replays the tour, like every store in the prototype).
 */

type Step = "hello" | "mine" | "mission" | "towers" | "tap" | "card" | "play" | "collect" | "won" | "tap2" | "ready" | "build" | "done"

/** The subject with its article, for « برج … » in وائل's lines (the programme names them bare). */
const DEFINITE: Record<string, string> = {
  maths: "الرياضيات", physique: "الفيزياء", chimie: "الكيمياء", sciphys: "العلوم الفيزيائية", svt: "علوم الحياة والأرض", arabe: "العربية", francais: "الفرنسية",
  anglais: "الأنڤليزية", philo: "الفلسفة", histoire: "التاريخ", geographie: "الجغرافيا", islamique: "التفكير الإسلامي",
  civique: "التربية المدنية", informatique: "الإعلامية", technologie: "التكنولوجيا", mecanique: "الهندسة الميكانيكية", electrique: "الهندسة الكهربائية", algo: "الخوارزميات والبرمجة",
  sti: "أنظمة وتكنولوجيات المعلومات", economie: "الاقتصاد", gestion: "التصرّف", biologie: "العلوم البيولوجية", sport: "الاختصاص الرياضي",
}

/** The tower the tour restores: maths when the programme has it, else its heaviest subject. */
const FIRST_TOWER = "tour-maths"
const COST = 30
const PER_ANSWER = 10

type Q = { lang: string; q: string; choices: string[]; answer: number; explain: string }
/** If the picked year has no set for that subject: the 1ère maths set. */
const FALLBACK: Q[] = ((quizSeed as { entries: { id: string; questions: Q[] }[] }).entries.find((e) => e.id === "math-1")?.questions ?? []).slice(0, 3)

/** What وائل says and does on each step (his line + the pose of the shared 3D set). */
const linesFor = (tower: string): Record<Step, { title?: ReactNode; body?: ReactNode; pose: WaelPose; next?: boolean }> => ({
  // the opening, one line per scene (the client's wording)
  hello: { title: "مرحبا بيك في وائل أكاديمي!", pose: "wave", next: true },
  mine: { title: "كل تلميذ في وائل أكاديمي عندو مدينة خاصّة بيه!", pose: "present", next: true },
  mission: { title: "والتحدّي متاعك هو إنّك تبني مدينة أكبر وأقوى من مدن بقية التلامذة!", pose: "cheer", next: true },
  towers: { title: `خلّينا نبدأو في بناء ${tower} متاعك!`, pose: "present", next: true },
  tap: { title: `هذا ${tower}`, body: "مازال قديم… اضغط عليه باش نطوّروه!", pose: "present" },
  card: { title: "لازمك 30 نقطة", body: "باش يطلع للمستوى 1. العب واربح النقاط!", pose: "think" },
  play: { pose: "curious" },
  // the 30 coins fly to the counter: he watches, no line
  collect: { pose: "cheer" },
  won: { title: "برافو، جمعت 30 نقطة!", body: "توّا تنجم تطوّر البرج.", pose: "cheer", next: true },
  tap2: { title: "اضغط على البرج", body: "باش تطوّرو للمستوى 1.", pose: "present" },
  // the card again: only « طوّر البرج » is lit — no line over it
  ready: { pose: "cheer" },
  // while it builds he just watches: no line over the timer
  build: { pose: "proud" },
  done: { title: `${tower} طلع للمستوى 1!`, body: "كل مادّة تخدمها تطوّر برجها.", pose: "celebrate", next: true },
})
const POSES: WaelPose[] = ["wave", "present", "think", "curious", "cheer", "proud", "celebrate"]

/**
 * The camera shots: where the tower sits on screen (share of width / height) and how big (its footprint
 * as a share of the screen height). وائل keeps ONE place for the whole tour — big in the start corner —
 * so it's the town that moves behind him (the camera) and the light that moves (the Shade's holes).
 */
const SHOTS: Record<Step, { x: number; y: number; zoom: number } | null> = {
  // the welcome: the whole town behind him
  hello: null,
  mine: { x: 0.34, y: 0.6, zoom: 0.16 },
  mission: { x: 0.34, y: 0.62, zoom: 0.21 },
  towers: { x: 0.3, y: 0.68, zoom: 0.3 },
  tap: { x: 0.3, y: 0.68, zoom: 0.3 },
  // the tower's card holds the left side: the tower moves to the middle
  card: { x: 0.47, y: 0.7, zoom: 0.26 },
  play: { x: 0.47, y: 0.7, zoom: 0.26 },
  collect: { x: 0.47, y: 0.7, zoom: 0.26 },
  won: { x: 0.32, y: 0.68, zoom: 0.3 },
  tap2: { x: 0.3, y: 0.68, zoom: 0.3 },
  ready: { x: 0.47, y: 0.7, zoom: 0.26 },
  build: { x: 0.33, y: 0.7, zoom: 0.32 },
  done: { x: 0.33, y: 0.7, zoom: 0.32 },
}

/**
 * The welcome's big وائل, in the start corner like a game's guide: his 2:3 box 118 % of the screen tall,
 * cut by the bottom edge (head to hips), flush with the start edge; his mouth there sits 40 % across.
 */
const CORNER = { h: 1.18, top: 0.2, edge: 0.01, mouthX: 0.4, mouthY: 0.235 }

export default function TownTutorial() {
  const navigate = useNavigate()
  const user = useAuth((s) => s.currentUser)
  useEffect(() => mountSound(), [])

  const [step, setStep] = useState<Step>("hello")
  // the level picked on the loading screen decides the towers (a guest who skipped it: the default programme)
  const year = useOnboarding((s) => s.yearId) ?? DEFAULT_YEAR
  const [points, setPoints] = useState(0)
  const [mathsLevel, setMathsLevel] = useState(0)
  const [pointsBump, setPointsBump] = useState(0)

  /* ---- the town: a newcomer's — every subject tower still the old level-0 one */
  const buildings = useMemo(
    () => {
      const town = townFor(year, "flat")
      const firstId = town.some((b) => b.id === FIRST_TOWER) ? FIRST_TOWER : (town.find((b) => b.kind === "tower")?.id ?? FIRST_TOWER)
      return town.map((b) => (b.kind === "tower" ? { ...b, level: b.id === firstId ? mathsLevel : 0 } : b))
    },
    [mathsLevel, year],
  )
  const tower = buildings.find((b) => b.id === FIRST_TOWER) ?? buildings.find((b) => b.kind === "tower")!
  const TOWER_ID = tower.id
  const towerKey = tower.subject ?? "maths"
  const towerName = DEFINITE[towerKey] ? `برج ${DEFINITE[towerKey]}` : tower.name.ar
  const LINES = useMemo(() => linesFor(towerName), [towerName])
  const questions = useMemo(() => {
    const own = quizFor(year, matiereOfTower(towerKey)).slice(0, 3)
    return (own.length === 3 ? own : FALLBACK) as Q[]
  }, [year, towerKey])
  // its footprint in world px across (64 per tile of w + h, halved): 128 for a 2 × 2, 64 for a 1 × 1
  const TW = (tower.w + tower.h) * 32

  /* ---- the scripted camera */
  const camera = useCamera({
    bounds: WORLDS.flat,
    space: SPACES.flat,
    minFit: 0.5,
    minScaleAt: flatMinScale,
    maxScale: 3.2,
    initial: (vw, vh, minS) => {
      const K = MAP_N / 24
      const c = iso(FLAT_N / 2, FLAT_N / 2)
      return { cx: c.x - 40 * K, cy: c.y - 10 * K, s: Math.max(minS, Math.min(vw / (1220 * K), vh / (740 * K))) }
    },
  })
  const anchor = useMemo(() => buildingAnchor(tower), [tower])
  useEffect(() => {
    const shot = SHOTS[step]
    let raf = 0
    // on the very first frame the viewport isn't measured yet: wait for it, then take the shot
    const take = (first: boolean) => {
      const { w, h } = camera.getSize()
      if (!w || !h) {
        raf = requestAnimationFrame(() => take(first))
        return
      }
      if (!shot) {
        if (!first) camera.recenter()
        return
      }
      // size the tower to a share of the screen height
      const s = (h * shot.zoom) / TW
      camera.flyTo(anchor.x, anchor.y, s, w * shot.x, h * shot.y, step === "towers" || step === "mine" || step === "mission" ? 1200 : 600)
    }
    take(step === "hello")
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, anchor.x, anchor.y])

  /* ---- where the tower is on screen, every frame (the overlays follow the camera) */
  const [pt, setPt] = useState<{ x: number; y: number; s: number; cx: number; cy: number; mx: number; my: number; vw: number; vh: number } | null>(null)
  // the card's two buttons, measured on screen every frame, for the light that singles one out
  const rootRef = useRef<HTMLDivElement>(null)
  const playRef = useRef<HTMLButtonElement>(null)
  const upRef = useRef<HTMLButtonElement>(null)
  const [btns, setBtns] = useState<{ play: Hole | null; up: Hole | null }>({ play: null, up: null })
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const c = camera.getCam()
      if (c) {
        const x = anchor.x * c.s + c.x
        const y = anchor.y * c.s + c.y
        const mx = 0
        const my = 0
        const { w: vw, h: vh } = camera.getSize()
        setPt((p) =>
          p && Math.abs(p.x - x) < 0.5 && Math.abs(p.y - y) < 0.5 && Math.abs(p.s - c.s) < 0.002 && p.vw === vw && p.vh === vh
            ? p
            : { x, y, s: c.s, cx: c.x, cy: c.y, mx, my, vw, vh },
        )
        const root = rootRef.current?.getBoundingClientRect()
        const holeOf = (el: HTMLElement | null): Hole | null => {
          if (!el || !root) return null
          const r = el.getBoundingClientRect()
          // wide enough to take in the pointing arrow beside the card
          return { x: r.left - root.left + r.width / 2 + 30, y: r.top - root.top + r.height / 2, rx: r.width / 2 + 110, ry: r.height * 1.25 }
        }
        const play = holeOf(playRef.current)
        const up = holeOf(upRef.current)
        setBtns((b) => (same(b.play, play) && same(b.up, up) ? b : { play, up }))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [camera, anchor.x, anchor.y])
  // the tower's box on screen: 128 world px wide, its art rising ~1.5× that above the footprint.
  // The anchor is measured for a full tower; the old (level-0) one is shorter, so the overlays aim lower.
  const box = pt ? { cx: pt.x, cy: pt.y, w: TW * pt.s, h: TW * 1.48 * pt.s } : null

  /* ---- the build: a timer, dust and light, then the restored tower */
  const [buildT, setBuildT] = useState(0)
  const [flash, setFlash] = useState(0)
  useEffect(() => {
    if (step !== "build") return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const total = reduce ? 600 : 2800
    const el = document.querySelector(`.map-bld[data-bid="${TOWER_ID}"]`)
    el?.classList.add("tut-building")
    sfx("processing")
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / total)
      setBuildT(t)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const swap = window.setTimeout(() => {
      el?.classList.remove("tut-building")
      setFlash(Date.now())
      setMathsLevel(1)
      sfx("level-up")
    }, total)
    const end = window.setTimeout(() => {
      sfx("achievement")
      setStep("done")
    }, total + 1300)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(swap)
      clearTimeout(end)
      el?.classList.remove("tut-building")
    }
  }, [step])

  const go = useCallback((s: Step) => setStep(s), [])
  const next = () => {
    if (step === "hello") go("mine")
    else if (step === "mine") go("mission")
    else if (step === "mission") go("towers")
    else if (step === "towers") go("tap")
    else if (step === "won") go("tap2")
    else if (step === "done") navigate(user ? "/mobilegame/accueil" : "/mobilegame/inscription", { viewTransition: true })
  }
  /* ---- the coins: after the third answer, 30 coins burst from the middle of the screen and fly together to
     the counter; each one that lands adds a point (the bar fills coin by coin to 30/30), then « برافو ». */
  const starRef = useRef<HTMLSpanElement>(null)
  const [rain, setRain] = useState<{ from: { x: number; y: number }; to: { x: number; y: number } } | null>(null)
  const startCollect = () => {
    const root = rootRef.current?.getBoundingClientRect()
    const star = starRef.current?.getBoundingClientRect()
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!root || !star || reduce) {
      setPoints(COST)
      setPointsBump(Date.now())
      sfx("success")
      go("won")
      return
    }
    setRain({
      from: { x: root.width / 2, y: root.height * 0.52 },
      to: { x: star.left - root.left + star.width / 2, y: star.top - root.top + star.height / 2 },
    })
    sfx("reward")
    go("collect")
  }
  const coinLanded = (n: number) => {
    setPoints((p) => Math.min(COST, p + 1))
    // a pulse of the counter every few coins (every coin would re-key it 30 times)
    if (n % 3 === 0) setPointsBump(Date.now())
    if (n % 5 === 0) sfx("press")
  }
  const coinsDone = () => {
    setRain(null)
    setPoints(COST)
    setPointsBump(Date.now())
    sfx("success")
    go("won")
  }
  const startBuild = () => {
    sfx("purchase")
    // the points are spent on the build
    setPoints(0)
    setPointsBump(Date.now())
    go("build")
  }

  const line = LINES[step]
  const showHud = step !== "hello" && step !== "mine" && step !== "mission"
  // وائل keeps his place in the start corner on every step (the town and the light move, not him);
  // he only steps away while the questions and the coins hold the screen
  const outside = true
  const away = step === "play" || step === "collect"
  // the bubble keeps its render's proportions: a width, and its height follows
  const bubbleW = pt ? Math.min(430, Math.max(300, pt.vw * (step === "card" ? 0.34 : 0.4))) : 320
  const corner = pt
    ? (() => {
        const h = pt.vh * CORNER.h
        const w = (h * 2) / 3
        const left = pt.vw * (1 - CORNER.edge) - w
        const top = pt.vh * CORNER.top
        // faceL: the left edge of his face (35 % across once mirrored) — the welcome's bubble sits just left of it
        return { left, top, w, h, mx: left + w * CORNER.mouthX, my: top + h * CORNER.mouthY, faceL: left + w * 0.35 }
      })()
    : null
  /* ---- the lights: when وائل talks the town goes dark and the light is on him; when something waits
     for a tap, the light is on it (the tower, then « طوّر البرج »). Soft elliptical holes in one dark layer. */
  const holes: Hole[] = (() => {
    if (!pt || !corner) return []
    const waelHole: Hole = { x: corner.left + corner.w * 0.45, y: corner.top + corner.h * 0.36, rx: corner.w * 0.6, ry: corner.h * 0.48 }
    const towerHole: Hole | null = box ? { x: box.cx, y: box.cy + box.h * 0.02, rx: box.w * 0.95, ry: box.h * 0.8 } : null
    const pick = (...hs: (Hole | null)[]) => hs.filter((h): h is Hole => !!h)
    switch (step) {
      case "hello":
      case "mine":
      case "mission":
      case "won":
        return [waelHole]
      case "towers":
      case "done":
        return pick(waelHole, towerHole)
      case "tap":
      case "tap2":
      case "build":
        return pick(towerHole)
      case "card":
        return pick(waelHole, btns.play)
      case "ready":
        return pick(btns.up)
      default:
        return []
    }
  })()

  return (
    <div ref={rootRef} className="tut relative h-full w-full overflow-clip bg-v2-deep [container-type:size]" dir="rtl" lang="ar">
      {/* L1 — the town (camera-scripted: no hand panning here, every tap belongs to the tour) */}
      <div className="map-land-bg absolute inset-0" dir="ltr">
        <div ref={camera.viewportRef} className="map-viewport pointer-events-none absolute inset-0" aria-hidden>
          <div ref={camera.worldRef} className="map-world">
            <SpaceLayer shape="flat" />
            <TownMap
              shape="flat"
              buildings={buildings}
              selectedId={step === "tap" || step === "card" || step === "tap2" || step === "ready" ? TOWER_ID : null}
              hoveredId={null}
              onKeySelect={() => {}}
            />
          </div>
        </div>
      </div>

      {/* L2 — the lights (above the town and the tower card, under وائل's line and the arrows) */}
      <Shade key={`shade-${step}`} holes={holes} light={step === "build" ? 0.55 : 0.82} />

      {/* L3 — the tap target, the bouncing arrow and the light ring on the tower */}
      {box && (step === "tap" || step === "tap2") && (
        <>
          <span aria-hidden className="tut-ring pointer-events-none absolute rounded-[50%]" style={{ left: box.cx, top: box.cy + box.w * 0.18, width: box.w * 1.15, height: box.w * 0.58 }} />
          <TutArrow style={{ left: box.cx, top: box.cy - box.h * 0.42 }} />
          <button
            type="button"
            aria-label={`${towerName} — اضغط باش تطوّرو`}
            onClick={() => {
              sfx("select")
              go(step === "tap2" ? "ready" : "card")
            }}
            className="absolute z-[36] -translate-x-1/2 -translate-y-1/2 rounded-3xl focus-visible:outline-[3px] focus-visible:outline-v2-cta"
            style={{ left: box.cx, top: box.cy + box.h * 0.08, width: box.w * 1.1, height: box.h * 0.85 }}
          />
        </>
      )}

      {/* the build: timer over the tower, dust at its foot, sparks, then a beam of light */}
      {box && step === "build" && <BuildFx box={box} t={buildT} />}
      {box && flash > 0 && (step === "build" || step === "done") && <RestoreFx key={flash} box={box} />}

      {/* L4 — the points counter (top END corner), from the moment towers matter */}
      {showHud && (
        <div className="absolute end-[calc(var(--gs-left)+12px)] top-[calc(var(--gs-top)+10px)] z-30 flex items-center gap-2 tut-in">
          <PointsBar points={points} bump={pointsBump} starRef={starRef} />
        </div>
      )}

      {/* L5 — وائل, big in the start corner for the whole tour: grounded, cut by the bottom edge, turned toward
          the town. Under the dark layer, so the light picks him out only when he talks. */}
      {corner && (
        <div
          className={cn(
            "pointer-events-none absolute z-[31] transition-[translate,opacity] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]",
            away && "translate-y-[30%] opacity-0",
          )}
          style={{ left: corner.left, top: corner.top, width: corner.w, height: corner.h, transform: "scaleX(-1)" }}
        >
          <Wael3D pose={line.pose} poses={POSES} shadow={false} className="h-full" />
        </div>
      )}

      {/* L6 — his line, coming out of his mouth: the card's nub sits at his mouth (measured on the pose art:
          23 % down the 2:3 box, 39 % across once mirrored → ~46 % of the screen's height, ~0.48 × its height in
          from the start edge; tuned on screenshots so the nub touches his beard). Compact: no name plate, no button — a tap anywhere moves on (below). */}
      {(line.title || line.body) && step !== "play" && pt && corner && (
        <section
          key={step}
          aria-live="polite"
          className={cn("tut-say absolute z-40 -translate-y-full", outside && "is-flip -translate-x-full")}
          // in the town: above-right of his head, the tail (bottom-left) on his mouth, wherever the camera puts him.
          // On the welcome he stands in the corner: the board is mirrored, beside his face (never over it), its tail
          // (now bottom-right) pointing down at his mouth.
          style={
            outside
              ? { width: bubbleW, left: corner.faceL - 4, top: corner.my + 16 }
              : { width: bubbleW, left: pt.mx - bubbleW * DIALOG_TIP + 4, top: pt.my - 2 }
          }
        >
          <GameDialog flip={outside}>
            {line.title && (
              <h1
                className={cn(
                  "font-black leading-[1.2]",
                  // a one-line scene that runs long (the challenge) steps down a size so it stays inside the board's face
                  typeof line.title === "string" && line.title.length > 40 ? "text-[calc(10.6px*var(--ts))]" : "text-[calc(12.5px*var(--ts))]",
                )}
              >
                {line.title}
                {!line.body && line.next && <ChevronLeft aria-hidden className="tut-more ms-1 inline size-[0.9em] align-[-0.12em] text-[#0491a5]" strokeWidth={3} />}
              </h1>
            )}
            {line.body && (
              <p className="mt-0.5 text-[calc(8.8px*var(--ts))] font-semibold leading-snug text-[#172e5b]/80">
                {line.body}
                {line.next && <ChevronLeft aria-hidden className="tut-more ms-1 inline size-[1.2em] align-[-0.2em] text-[#0491a5]" strokeWidth={3} />}
              </p>
            )}
          </GameDialog>
        </section>
      )}

      {/* a line that only tells: tap anywhere to move on (the whole screen is the button, like a game's guide) */}
      {line.next && (
        <button
          type="button"
          onClick={next}
          data-uisfx="forward"
          aria-label={step === "done" ? "كمّل" : "التالي"}
          className="absolute inset-0 z-[38] cursor-pointer focus-visible:outline-none"
        />
      )}

      {/* L7 — the tower's card (END side): level 0 → 1, the price in points, and the two ways */}
      {(step === "card" || step === "ready") && (
        <TowerCard
          name={towerName}
          towerKey={towerKey}
          points={points}
          ready={step === "ready"}
          playRef={playRef}
          upRef={upRef}
          onPlay={() => {
            sfx("open")
            go("play")
          }}
          onUpgrade={startBuild}
        />
      )}

      {/* L9 — the 30 coins flying to the counter */}
      {rain && <CoinRain from={rain.from} to={rain.to} onLand={coinLanded} onDone={coinsDone} />}

      {/* L8 — « العب واربح »: three questions, +10 each */}
      {step === "play" && (
        <Challenge
          questions={questions}
          onRight={() => {}}
          onDone={startCollect}
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ parts */

/** A soft light hole in the dark layer: an ellipse centred at (x, y), in screen px. */
type Hole = { x: number; y: number; rx: number; ry: number }
const same = (a: Hole | null, b: Hole | null) =>
  a === b || (!!a && !!b && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.rx - b.rx) < 0.5 && Math.abs(a.ry - b.ry) < 0.5)

/**
 * The dark layer with its lights: one deep-teal veil through an SVG mask — white everywhere, a soft
 * black ellipse per hole (black in the middle fading out at its rim), so every hole cuts through and
 * overlapping holes simply merge. A warm glow sits in each hole. No hole: no veil.
 */
function Shade({ holes, light }: { holes: Hole[]; light: number }) {
  const id = useId().replace(/:/g, "")
  if (!holes.length) return null
  return (
    <div aria-hidden className="tut-in pointer-events-none absolute inset-0 z-[32]">
      <svg className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id={`${id}-h`}>
            <stop offset="0.55" stopColor="#000" stopOpacity="1" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <mask id={`${id}-m`}>
            <rect width="100%" height="100%" fill="#fff" />
            {holes.map((h, i) => (
              <ellipse key={i} cx={h.x} cy={h.y} rx={h.rx} ry={h.ry} fill={`url(#${id}-h)`} />
            ))}
          </mask>
        </defs>
        {/* the deep teal darkened to a night veil (no token is that dark) */}
        <rect width="100%" height="100%" fill="#041e24" fillOpacity={light} mask={`url(#${id}-m)`} />
      </svg>
      {holes.map((h, i) => (
        <span
          key={i}
          className="tut-glow absolute rounded-[50%]"
          style={{ left: h.x - h.rx * 0.6, top: h.y - h.ry * 0.6, width: h.rx * 1.2, height: h.ry * 1.2 }}
        />
      ))}
    </div>
  )
}

/**
 * 30 coins that burst out of one point, scatter for a beat, then fly together — staggered by a few
 * milliseconds each — to the counter's star. Each one calls `onLand(n)` as it arrives; `onDone` once
 * the last has landed. Pure CSS motion (translate / scale / opacity), positions from CSS variables.
 */
const COINS = Array.from({ length: COST }, (_, i) => {
  // a ring of scatter points around the burst, two radii, slightly jittered
  const a = (i / COST) * Math.PI * 2 + (i % 2) * 0.2
  const r = 46 + (i % 3) * 22
  return { sx: Math.cos(a) * r, sy: Math.sin(a) * r * 0.75, delay: (i % 10) * 34 + Math.floor(i / 10) * 70 }
})
function CoinRain({ from, to, onLand, onDone }: { from: { x: number; y: number }; to: { x: number; y: number }; onLand: (n: number) => void; onDone: () => void }) {
  const landed = useRef(0)
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-50">
      {COINS.map((c, i) => (
        <span
          key={i}
          className="tut-coinfly absolute size-8 drop-shadow-[0_3px_3px_rgb(0_0_0/.35)]"
          style={
            {
              left: from.x - 16,
              top: from.y - 16,
              "--sx": `${c.sx}px`,
              "--sy": `${c.sy}px`,
              "--tx": `${to.x - from.x}px`,
              "--ty": `${to.y - from.y}px`,
              animationDelay: `${c.delay}ms`,
            } as CSSProperties
          }
          onAnimationEnd={() => {
            landed.current += 1
            onLand(landed.current)
            if (landed.current === COINS.length) onDone()
          }}
        >
          <Coin className="size-full" />
        </span>
      ))}
    </div>
  )
}

/** The Wael coin — the game's currency, a 3D gold coin with his embossed portrait (Scenario render). */
function Coin({ className }: { className?: string }) {
  return <img src={waelCoin} alt="" aria-hidden draggable={false} className={cn("select-none", className)} />
}

/**
 * A chunky arrow pointing down at what to tap — a Scenario render in the coin and bubble's 3D style
 * (glossy orange, navy rim, a visible lower edge), shown whole at its own ratio.
 */
function TutArrow({ style, side = false }: { style: CSSProperties; side?: boolean }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute z-10", side ? "tut-arrow-side" : "tut-arrow -translate-x-1/2")} style={style}>
      <img src={tapArrow} alt="" draggable={false} className="block size-16 select-none object-contain drop-shadow-[0_6px_8px_rgb(0_0_0/.35)]" />
    </span>
  )
}

/** The points counter: the Wael coin and a bar that fills toward the 30 the tower costs. */
function PointsBar({ points, bump, starRef }: { points: number; bump: number; starRef?: RefObject<HTMLSpanElement | null> }) {
  return (
    <div key={bump} className={cn("flex items-center gap-2 rounded-full border-2 border-[#172e5b] bg-[#0b2d3a]/85 py-1 pe-1 ps-3 shadow-[0_4px_0_rgb(0_0_0/.25)]", bump && "tut-bump")}>
      {/* #0b2d3a — the dialogue cards' deep teal, darker than any token, over the town */}
      <span className="text-[calc(7.4px*var(--ts))] font-extrabold text-white/80">نقاط</span>
      <span className="relative h-4 w-28 overflow-hidden rounded-full bg-white/15">
        <span
          className="absolute inset-y-0 start-0 rounded-full bg-[#f5b301] transition-[width] duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
          // #f5b301 — the coin gold of the points (same family as --accent-500, brighter for a HUD on the dark sky)
          style={{ width: `${(points / COST) * 100}%`, boxShadow: "inset 0 -3px 0 rgb(0 0 0 / .18)" }}
        />
        <bdi dir="ltr" className="absolute inset-0 grid place-items-center text-[calc(7.4px*var(--ts))] font-black tabular-nums text-white [text-shadow:0_1px_0_rgb(0_0_0/.5)]">
          {points}/{COST}
        </bdi>
      </span>
      <span ref={starRef} className="-my-1.5 -me-1.5 block size-10 drop-shadow-[0_2px_2px_rgb(0_0_0/.4)]">
        <Coin className="size-full" />
      </span>
    </div>
  )
}

/** The maths tower's card: what the next level looks like, what it costs, and how to get there. */
function TowerCard({
  name,
  towerKey,
  points,
  ready,
  onPlay,
  onUpgrade,
  playRef,
  upRef,
}: {
  name: string
  towerKey: string
  points: number
  ready: boolean
  onPlay: () => void
  onUpgrade: () => void
  playRef: RefObject<HTMLButtonElement | null>
  upRef: RefObject<HTMLButtonElement | null>
}) {
  const ui = usePlatformUi()
  const enough = points >= COST
  return (
    <section
      aria-label={name}
      className="tut-card absolute bottom-[calc(var(--gs-bottom)+10px)] end-[calc(var(--gs-left)+10px)] top-[calc(var(--gs-top)+46px)] z-30 flex w-[31%] min-w-[250px] flex-col rounded-[24px] border-[3px] border-[#172e5b] bg-[#fbf3e4] p-3 text-[#172e5b] shadow-[0_6px_0_rgb(23_46_91/.45),0_18px_30px_rgb(0_0_0/.25)]"
    >
      <header className="flex items-center gap-2.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#0491a5] text-white shadow-[0_3px_0_#036b7a]">
          <Sigma className="size-5" strokeWidth={2.6} />
        </span>
        <div className="min-w-0">
          <h2 className="text-[calc(12px*var(--ts))] font-black leading-tight">{name}</h2>
        </div>
      </header>

      {/* 0 → 1: the two looks of the tower, side by side */}
      <div className="mt-1.5 flex min-h-[64px] flex-1 items-center justify-center gap-1">
        <figure className="flex h-full min-h-0 flex-1 flex-col items-center">
          {/* the town art keeps the tower low on a tall canvas: scaled from its foot so the building fills the box */}
          <span className="relative min-h-0 w-full flex-1 overflow-hidden">
            <img src={towerArt(towerKey, true)} alt="البرج القديم" className="absolute inset-0 h-full w-full origin-bottom scale-[1.9] object-contain object-bottom opacity-85 grayscale-[.3]" draggable={false} />
          </span>
          <figcaption className="text-[calc(7px*var(--ts))] font-extrabold text-[#172e5b]/60">
            <bdi dir="ltr">0</bdi> المستوى
          </figcaption>
        </figure>
        <ArrowLeft className="size-6 shrink-0 text-[#0491a5]" strokeWidth={3} aria-hidden />
        <figure className="flex h-full min-h-0 flex-1 flex-col items-center">
          <span className="relative min-h-0 w-full flex-1 overflow-hidden">
            <img src={towerArt(towerKey)} alt="البرج بعد التطوير" className="absolute inset-0 h-full w-full origin-bottom scale-[1.35] object-contain object-bottom drop-shadow-[0_0_10px_rgb(138_255_107/.6)]" draggable={false} />
          </span>
          <figcaption className="text-[calc(7px*var(--ts))] font-extrabold text-[#036b7a]">
            <bdi dir="ltr">1</bdi> المستوى
          </figcaption>
        </figure>
      </div>

      {/* the price */}
      <div className="mt-2">
        <div className="flex items-baseline justify-between text-[calc(7.6px*var(--ts))] font-extrabold">
          <span>الثمن</span>
          <bdi dir="ltr" className="tabular-nums">
            {Math.min(points, COST)} / {COST} <Coin className="inline size-[1.35em] align-[-0.35em]" />
          </bdi>
        </div>
        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#172e5b]/12">
          <div className="h-full rounded-full bg-[#f5b301] transition-[width] duration-500" style={{ width: `${(Math.min(points, COST) / COST) * 100}%` }} />
        </div>
      </div>

      <div className="relative mt-2.5 flex flex-col gap-2">
        <button
          ref={upRef}
          type="button"
          onClick={() => (enough ? onUpgrade() : sfx("blocked"))}
          aria-disabled={!enough || undefined}
          className={cn(ui.cta, "w-full gap-2 text-[calc(9.5px*var(--ts))]", !enough && "bg-[#172e5b]/12 text-[#172e5b]/50 shadow-none")}
        >
          طوّر البرج
          <bdi dir="ltr" className="flex items-center gap-1 rounded-full bg-black/10 py-px pe-2 ps-0.5 text-[0.85em] tabular-nums">
            <Coin className="size-[1.5em]" /> {COST}
          </bdi>
        </button>
        {!ready && (
          <button ref={playRef} type="button" onClick={onPlay} className={cn(ui.cta, "w-full gap-2 text-[calc(9.5px*var(--ts))]")}>
            العب واربح
          </button>
        )}
        {/* the arrow points at the one thing to do now */}
        <TutArrow side style={{ insetInlineStart: "-58px", top: ready ? "-6px" : "48px" }} />
      </div>
    </section>
  )
}

/** « العب واربح » — three maths questions; a right answer pays +10 and moves on, a wrong one explains and lets you retry. */
function Challenge({ questions: QUESTIONS, onRight, onDone }: { questions: Q[]; onRight: () => void; onDone: () => void }) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number[]>([])
  const [burst, setBurst] = useState(0)
  const q = QUESTIONS[i]
  const right = picked != null && picked === q?.answer
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const pick = (k: number) => {
    if (right) return
    setPicked(k)
    if (k === q.answer) {
      sfx("reward")
      setBurst(Date.now())
      onRight()
      timer.current = window.setTimeout(() => {
        if (i + 1 >= QUESTIONS.length) onDone()
        else {
          setI(i + 1)
          setPicked(null)
          setWrong([])
        }
      }, 1100)
    } else {
      sfx("error")
      setWrong((w) => [...w, k])
    }
  }
  if (!q) return null
  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-[#041e24]/55 p-[calc(var(--gs-top)+8px)_calc(var(--gs-right)+16px)_calc(var(--gs-bottom)+8px)_calc(var(--gs-left)+16px)] tut-in">
      {/* #041e24 — the deep teal darkened to a scrim (no token is that dark) */}
      <section aria-label="العب واربح" className="tut-card flex max-h-full w-[min(560px,100%)] flex-col rounded-[26px] border-[3px] border-[#172e5b] bg-[#fbf3e4] p-4 text-[#172e5b] shadow-[0_6px_0_rgb(23_46_91/.45)]">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {QUESTIONS.map((_, k) => (
              <span key={k} className={cn("h-2.5 w-8 rounded-full", k < i || (k === i && right) ? "bg-v2-cta shadow-[inset_0_-2px_0_#5bcd3f]" : k === i ? "bg-[#172e5b]/30" : "bg-[#172e5b]/12")} />
            ))}
            <span className="ms-1 text-[calc(7.6px*var(--ts))] font-extrabold text-[#172e5b]/65">
              سؤال <bdi dir="ltr">{i + 1}/{QUESTIONS.length}</bdi>
            </span>
          </div>
          <span className="relative flex items-center gap-1 rounded-full border-2 border-[#172e5b] bg-[#f5b301] py-0.5 pe-2.5 ps-0.5 text-[calc(8px*var(--ts))] font-black">
            <Coin className="-my-1.5 size-7" /> <bdi dir="ltr">+{PER_ANSWER}</bdi>
          </span>
        </header>
        <p dir={q.lang === "ar" ? "rtl" : "ltr"} lang={q.lang} className="mt-3 text-center text-[calc(13px*var(--ts))] font-black leading-snug">
          {q.q}
        </p>
        <div dir={q.lang === "ar" ? "rtl" : "ltr"} className="mt-3 grid grid-cols-2 gap-2.5">
          {q.choices.map((c, k) => {
            const isRight = right && k === q.answer
            const isWrong = wrong.includes(k)
            return (
              <button
                key={c}
                type="button"
                onClick={() => pick(k)}
                disabled={isWrong || right}
                className={cn(
                  // a flat game button (no lip, wael-game-ui): 2 px navy line, top highlight, press = scale
                  "relative flex min-h-14 items-center gap-2.5 rounded-[14px] border-2 border-[#172e5b] px-2.5 py-2 shadow-[inset_0_3px_0_rgb(255_255_255/.55)] transition-[transform,opacity,filter] duration-150 active:scale-95",
                  "focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-v2-brand",
                  "text-[calc(11px*var(--ts))] font-black",
                  isRight
                    ? // lime — the one right answer (wael-game-ui lime)
                      "bg-[linear-gradient(#d4f36b,#8cc614_65%)] text-[#172e5b] scale-105"
                    : isWrong
                      ? // coral, faded — the wrong pick (wael-game-ui coral)
                        "bg-[linear-gradient(#ff8a7a,#e0584a_60%)] text-white opacity-60 [-webkit-text-stroke:2.5px_#172e5b] [paint-order:stroke_fill] tut-shake"
                      : // teal — the game's blue buttons (#2fc4d6 light → #0491a5), white outlined game text
                        "bg-[linear-gradient(#2fc4d6,#0491a5_65%)] text-white [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill] hover:brightness-110",
                  right && !isRight && "opacity-50",
                )}
              >
                {/* the letter on a gold coin, like a game key */}
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] text-[calc(8.5px*var(--ts))] font-black text-[#172e5b] shadow-[inset_0_2px_0_rgb(255_255_255/.6)] [-webkit-text-stroke:0]"
                >
                  {isRight ? <Check className="size-4" strokeWidth={3.5} /> : isWrong ? <X className="size-4" strokeWidth={3.5} /> : (q.lang === "ar" ? ["أ", "ب", "ج", "د"] : ["A", "B", "C", "D"])[k]}
                </span>
                <span className="min-w-0 flex-1 text-center">{c}</span>
                <span aria-hidden className="w-8 shrink-0" />
                {isRight && (
                  <span className="pointer-events-none absolute -top-3 end-2 flex items-center gap-0.5 rounded-full border-2 border-[#172e5b] bg-[#f5b301] px-2 text-[calc(8px*var(--ts))] font-black text-[#172e5b] tut-coin">
                    <bdi dir="ltr">+{PER_ANSWER}</bdi> <Coin className="-my-1 -me-1.5 size-6" />
                  </span>
                )}
                {isRight && <GameBurst at={burst} />}
              </button>
            )
          })}
        </div>
        <p dir={wrong.length && !right && q.lang !== "ar" ? "ltr" : "rtl"} className={cn("mt-2.5 min-h-[2.6em] text-center text-[calc(8.4px*var(--ts))] font-semibold leading-snug", right ? "text-[#0e6b4e]" : "text-[#172e5b]/70")}>
          {right ? `صحيح! ${(i + 1) * PER_ANSWER}/${COST} نقطة في الجيب` : wrong.length ? q.explain : null}
        </p>
      </section>
    </div>
  )
}

/** While it builds: a timer bar over the tower, dust rolling at its foot, sparks of work. */
function BuildFx({ box, t }: { box: { cx: number; cy: number; w: number; h: number }; t: number }) {
  const left = Math.max(0, Math.ceil(3 * (1 - t)))
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      {/* dust: puffs rolling around the plinth */}
      {Array.from({ length: 9 }, (_, k) => (
        <span
          key={k}
          className="tut-dust absolute rounded-full bg-[#e9dcc0]"
          style={{
            left: box.cx + (k - 4) * box.w * 0.14,
            top: box.cy + box.w * 0.12 + ((k * 37) % 5) * 3,
            width: box.w * (0.22 + (k % 3) * 0.06),
            height: box.w * (0.22 + (k % 3) * 0.06),
            animationDelay: `${k * 140}ms`,
          }}
        />
      ))}
      {/* sparks */}
      {Array.from({ length: 6 }, (_, k) => (
        <span key={`s${k}`} className="tut-spark absolute size-2 rounded-full bg-[#ffd166]" style={{ left: box.cx + (k - 2.5) * box.w * 0.12, top: box.cy - box.h * (0.25 + (k % 3) * 0.15), animationDelay: `${k * 230}ms` }} />
      ))}
      {/* the timer: hammer + bar + seconds */}
      <div className="absolute flex -translate-x-1/2 items-center gap-1.5" style={{ left: box.cx, top: box.cy - box.h * 0.5 }}>
        <span className="tut-hammer grid size-8 place-items-center rounded-xl border-2 border-[#172e5b] bg-[#fbf3e4] text-[#172e5b]">
          <Hammer className="size-4" strokeWidth={2.6} />
        </span>
        <span dir="ltr" className="relative h-5 w-32 overflow-hidden rounded-full border-2 border-[#172e5b] bg-[#0b2d3a]">
          <span className="absolute inset-y-0 left-0 bg-v2-cta" style={{ width: `${t * 100}%`, boxShadow: "inset 0 -3px 0 #5bcd3f" }} />
          <span className="absolute inset-0 grid place-items-center text-[calc(7.4px*var(--ts))] font-black text-white [text-shadow:0_1px_0_rgb(0_0_0/.6)]">{left}s</span>
        </span>
      </div>
    </div>
  )
}

/** The moment it's restored: a flash, a column of light, a burst and the « المستوى 1 » stamp. */
function RestoreFx({ box }: { box: { cx: number; cy: number; w: number; h: number } }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <span className="tut-flash absolute inset-0" style={{ "--fx": `${box.cx}px`, "--fy": `${box.cy - box.h * 0.3}px` } as CSSProperties} />
      <span className="tut-beam absolute -translate-x-1/2" style={{ left: box.cx, top: 0, height: box.cy + box.w * 0.2, width: box.w * 0.9 }} />
      <span className="absolute" style={{ left: box.cx, top: box.cy - box.h * 0.3 }}>
        <GameBurst at={1} />
      </span>
      <span className="tut-stamp absolute -translate-x-1/2 rounded-2xl border-[3px] border-[#5bcd3f] bg-[#e8ffe0] px-3 py-1 text-[calc(12px*var(--ts))] font-black text-[#0e6b4e]" style={{ left: box.cx, top: box.cy - box.h * 1.05 }}>
        {/* the stamp: lime edge #5bcd3f, lime-soft #e8ffe0, emerald text #0e6b4e — the play skin's « done » stamp colours as literals */}
        المستوى <bdi dir="ltr">1</bdi>
      </span>
    </div>
  )
}
