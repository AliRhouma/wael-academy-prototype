import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { Check, CheckCircle2, ChevronLeft, Eraser, Hand, LocateFixed, Minus, Move, Navigation2, Plus, RotateCcw, Store, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/lib/hooks"
import { mountSound, sfx } from "@/features/student-v2/sound"
import { gBtn, gCta } from "@/features/game/shared/ui"
import { BuildingPanel, KIND_UI, type UpgradeState } from "./BuildingPanel"
import { BuildingVisual, topHeight } from "./BuildingArt"
import { diamond, iso, toGrid } from "./iso"
import { C } from "./palette"
import { DEFAULT_YEAR, MAP_N, PROGRAMME_YEARS, SCHOOL_ID, gridN, spotFree, townFor, type Building } from "./townLayout"
import { useTownEdits, type Spot } from "./townEdits"
import yearsSeed from "@/data/seed/years.json"
import { TownMap, WORLDS, buildingAnchor } from "./TownMap"
import { SPACES, SpaceLayer, flatMinScale } from "./Space"
import type { TownShape } from "./townLayout"
import { useCamera } from "./useCamera"
import { TowerInside } from "./TowerInside"
import { GameHud } from "./GameHud"
import { StudyPanel } from "./StudyPanel"
import { ChatPanel } from "./ChatPanel"
import enterIcon from "@/assets/hud/enter.webp"
import buildIcon from "@/assets/hud/build.webp"
import { ProfilePanel } from "./ProfilePanel"
import { CalendarPanel } from "./CalendarPanel"
import { ShopPanel, Thumb } from "./ShopPanel"
import { cellKey, ITEM, rowOf, useTownDecor, type ShopItem } from "./townDecor"
import type { TownDesign } from "./townDesigns"
import waelCoin from "@/assets/ui/wael_coin.webp"
import "./map.css"

const RoomLayer = lazy(() => import("./room/RoomLayer").then((m) => ({ default: m.RoomLayer })))
const BooksPanel = lazy(() => import("./books/BooksPanel").then((m) => ({ default: m.BooksPanel })))

/**
 * `/map` — « مدينتي », the student's isometric town (game version).
 *
 * Full-screen, drawn entirely in code (SVG). Pan / zoom with the camera hook,
 * tap a building to open its card; « Améliorer » bumps its level in page state
 * (the school caps everyone else — a display rule, no real engine), « Entrer »
 * goes to the building's placeholder (`/map?entrer=<id>`, an overlay over the
 * town so the camera is where you left it).
 *
 * The town floats in a finite field of stars (`Space.tsx`): you can drift away
 * from it, up to the edge of space, and a « Retour à ma ville » button — its
 * arrow pointing at the town — brings you home.
 *
 * Two shapes of the same town (`shape`): the square island at `/map`, the
 * small round planet at `/map/planete`.
 *
 * `framed`: the same town inside the game app's phone (`/mobilegame/accueil`,
 * the place login leads to) — it fills the screen instead of the window,
 * keeps its controls clear of the notch and home bar (the frame's `--gs-*`
 * insets) and the « Entrer » overlay stays inside the phone. `back` is where
 * the round back button goes.
 */
/** « باك — علوم تجريبية » for the programme picker and chip. */
const YEAR_NAME = new Map((yearsSeed as { id: string; name: string }[]).map((y) => [y.id, y.name]))

export default function TownMapPage({
  shape = "island",
  framed = false,
  back = "/webgame",
  yearId,
}: {
  shape?: TownShape
  framed?: boolean
  back?: string
  /** The student's year: the town shows one tower per exam subject of its programme. */
  yearId?: string | null
}) {
  // the programme the town is built from — the student's, or picked on /map to preview any filière
  const [year, setYear] = useState(() => (yearId && PROGRAMME_YEARS.includes(yearId) ? yearId : DEFAULT_YEAR))
  const BUILDINGS = useMemo(() => townFor(year, shape), [year, shape])
  const N = gridN(shape)
  const isMobile = useIsMobile()
  const navigate = useNavigate()
  const location = useLocation()
  const [params, setParams] = useSearchParams()

  useEffect(() => mountSound(), [])
  useEffect(() => {
    const before = document.title
    document.title = "Ma ville — Wael Academy"
    return () => {
      document.title = before
    }
  }, [])

  /* ---- data: levels live in page state; one object per building, rebuilt only when ITS level moves */
  const [levels, setLevels] = useState<Record<string, number>>(() => Object.fromEntries(BUILDINGS.map((b) => [b.id, b.level])))
  // a new programme → its own towers, at their starting levels
  useEffect(() => {
    setLevels((prev) => ({ ...Object.fromEntries(BUILDINGS.map((b) => [b.id, b.level])), ...Object.fromEntries(Object.entries(prev).filter(([id]) => !id.startsWith("tour-"))) }))
  }, [BUILDINGS])
  /* ---- moving towers: where the student put them (store, per programme) and the one being moved now */
  const moved = useTownEdits((s) => s.moved[year])
  const moveTower = useTownEdits((s) => s.move)
  const unmoveTower = useTownEdits((s) => s.unmove)
  const [moving, setMoving] = useState<({ id: string } & Spot) | null>(null)
  /** « Aménager »: tap any tower to pick it up (after each move you stay in the mode until « Terminer »). */
  const [editing, setEditing] = useState(false)
  const editingRef = useRef(editing)
  editingRef.current = editing
  const movingRef = useRef(moving)
  movingRef.current = moving

  const cache = useRef(new Map<string, Building>())
  const buildings = useMemo(
    () =>
      BUILDINGS.map((b) => {
        // keyed by programme too: « tour-maths » is a 2×2 in one filière and a 1×1 elsewhere
        const key = `${year}:${b.id}`
        const level = levels[b.id] ?? b.level
        const at = moving?.id === b.id ? moving : (moved?.[b.id] ?? b)
        const prev = cache.current.get(key)
        if (prev && prev.level === level && prev.x === at.x && prev.y === at.y) return prev
        const next = { ...b, level, x: at.x, y: at.y }
        cache.current.set(key, next)
        return next
      }),
    [levels, BUILDINGS, year, moved, moving],
  )
  const byId = useMemo(() => new Map(buildings.map((b) => [b.id, b])), [buildings])
  const byIdRef = useRef(byId)
  byIdRef.current = byId
  const schoolLevel = levels[SCHOOL_ID]
  const townLevel = buildings.reduce((sum, b) => sum + b.level, 0)

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [studyOpen, setStudyOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [roomOpen, setRoomOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const selIdRef = useRef(selectedId)
  selIdRef.current = selectedId
  /* ---- the shop: what the student built (store), and the build mode — an item picked, laid by dragging */
  const [buildOpen, setBuildOpen] = useState(false)
  const [booksOpen, setBooksOpen] = useState(false)
  const decorCells = useTownDecor((s) => s.cells)
  const coins = useTownDecor((s) => s.coins)
  const [build, setBuild] = useState<{ item: ShopItem; erase: boolean } | null>(null)
  const buildRef = useRef(build)
  buildRef.current = build
  /** The tile under the finger while building: green where the item goes, red where it can't. */
  const [cursor, setCursorRaw] = useState<{ x: number; y: number; ok: boolean } | null>(null)
  // the build cursor moves with every pointer event: only a new tile (or verdict) re-renders the town
  const setCursor = useCallback(
    (c: { x: number; y: number; ok: boolean } | null) =>
      setCursorRaw((prev) => (prev === c || (prev && c && prev.x === c.x && prev.y === c.y && prev.ok === c.ok) ? prev : c)),
    [],
  )
  // a built decoration: picked by a tap (its bar: remove it), carried by a press-and-drag
  const [decorSel, setDecorSel] = useState<{ key: string; row: boolean } | null>(null)
  // the picked tiles: one decoration or one wall / road tile, or its whole row
  const selKeys = useMemo(() => (!decorSel || !decorCells[decorSel.key] ? [] : decorSel.row ? rowOf(decorCells, decorSel.key) : [decorSel.key]), [decorSel, decorCells])
  const selKeysRef = useRef<string[]>([])
  selKeysRef.current = selKeys
  // fx / fy: the tile under the finger when it pressed (a tall sprite is pressed above its own tile), the drag is
  // measured from there — so a press that doesn't move never moves anything
  const [decorDrag, setDecorDrag] = useState<{ keys: string[]; sx: number; sy: number; fx?: number; fy?: number; dx: number; dy: number; ok: boolean; moved: boolean } | null>(null)
  const decorDragRef = useRef<typeof decorDrag>(null)
  const decorMoveRef = useRef<(world: { x: number; y: number }, phase: "move" | "end") => void>(() => {})
  const shift = (k: string, dx: number, dy: number) => {
    const [x, y] = k.split(",").map(Number)
    return { x: x + dx, y: y + dy }
  }
  // while tiles are carried, they are drawn where they would land (when they can)
  const shownDecor = useMemo(() => {
    if (!decorDrag?.moved || !decorDrag.ok) return decorCells
    const cells = { ...decorCells }
    for (const k of decorDrag.keys) delete cells[k]
    for (const k of decorDrag.keys) {
      const t = shift(k, decorDrag.dx, decorDrag.dy)
      cells[cellKey(t.x, t.y)] = decorCells[k]
    }
    return cells
  }, [decorCells, decorDrag])
  const decorMarks = useMemo(
    () => (decorDrag?.moved ? decorDrag.keys.map((k) => ({ ...shift(k, decorDrag.dx, decorDrag.dy), ok: decorDrag.ok })) : selKeys.map((k) => shift(k, 0, 0))),
    [decorDrag, selKeys],
  )
  const lastCell = useRef<string | null>(null)
  const paintRef = useRef<(world: { x: number; y: number }, how: "tap" | "move" | "end") => void>(() => {})
  // the game's town only: a tower can't land on a wall or a decoration the student built — roads and paving don't
  // block it (it simply stands on them), or a town laid from a design, paved round every tower, would freeze them
  const builtAt = useCallback(
    (gx: number, gy: number) => {
      if (shape !== "flat") return false
      const id = useTownDecor.getState().cells[cellKey(gx, gy)]
      return !!id && ITEM.get(id)?.layer !== "ground"
    },
    [shape],
  )
  /** The game app's direct drag: where on the tower it was grabbed, where it is now, whether it left its tile. */
  const dragRef = useRef<{ id: string; ox: number; oy: number; x: number; y: number; moved: boolean } | null>(null)
  const quickDragRef = useRef<(world: { x: number; y: number }, phase: "move" | "end") => void>(() => {})
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [touched, setTouched] = useState(false)
  /** null while the town is on screen; the direction to it while you are out in space */
  const [away, setAway] = useState<number | null>(null)
  const selected = selectedId ? byId.get(selectedId) ?? null : null
  const movingB = moving ? byId.get(moving.id) ?? null : null
  const movingOk = movingB ? spotFree(shape, buildings.filter((o) => o.id !== movingB.id), movingB.x, movingB.y, movingB.w, movingB.h, builtAt) : false
  // the green / red footprint: a stable object, so the (memoised) town only redraws when it changes
  const ghost = useMemo(
    () => (movingB ? { x: movingB.x, y: movingB.y, w: movingB.w, h: movingB.h, ok: movingOk } : build && cursor ? { ...cursor, w: 1, h: 1 } : null),
    [movingB, movingOk, build, cursor],
  )

  /* ---- toast (top, so it never sits on the sheet) */
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(t)
  }, [toast])
  const say = (text: string) => setToast({ id: Date.now(), text })

  /* ---- camera */
  const decorAt = (t: EventTarget | null) => (t instanceof Element ? t.closest("[data-decor]")?.getAttribute("data-decor") ?? null : null)
  const grabDecor = (t: EventTarget | null) => {
    const key = decorAt(t)
    if (!key) return false
    const cells = useTownDecor.getState().cells
    // only what is already picked (a tap picks it): a press on anything else pans the town — after a design the
    // town is full of decorations, and a drag on one must still move the town (user feedback, 2026-12-15)
    if (!cells[key] || !selKeysRef.current.includes(key)) return false
    const keys = selKeysRef.current
    const [sx, sy] = key.split(",").map(Number)
    decorDragRef.current = { keys, sx, sy, dx: 0, dy: 0, ok: true, moved: false }
    return true
  }
  const rowStartRef = useRef<string | null>(null)
  const buildGrab = (t: EventTarget | null) => {
    const bd = buildRef.current
    const key = decorAt(t)
    if (!bd || !key) return false
    const id = useTownDecor.getState().cells[key]
    const ok = bd.erase ? !!id : bd.item.layer !== "prop" && id === bd.item.id
    // the row starts from the tile pressed (a wall's post stands above the tiles behind it)
    rowStartRef.current = ok && !bd.erase ? key : null
    return ok
  }
  const idFrom = (t: EventTarget | null) => (t instanceof Element ? t.closest("[data-bid]")?.getAttribute("data-bid") ?? null : null)
  const selectRef = useRef<(id: string | null) => void>(() => {})
  const placeRef = useRef<(world: { x: number; y: number }, how: "tap" | "move" | "end") => void>(() => {})
  const pickRef = useRef<(id: string | null) => void>(() => {})
  const camera = useCamera({
    bounds: WORLDS[shape],
    space: SPACES[shape],
    minFit: 0.5,
    minScaleAt: shape === "flat" ? flatMinScale : undefined,
    maxScale: 2.6,
    initial: (vw, vh, minS) => {
      // the framings below were tuned on the 24-tile town; K keeps them as the grid grows
      const K = MAP_N / 24
      const mid = N / 2
      // the game app (landscape frame): close enough to read and move the towers, the planet's
      // rounded underside and the stars still in view — zoom out to see the whole little world
      if ((shape === "planet" || shape === "flat") && framed) {
        const c = iso(mid, mid)
        return { cx: c.x, cy: c.y - 10 * K, s: Math.max(minS, Math.min(vw / (1220 * K), vh / (740 * K))) }
      }
      // phones: a close, readable slice around the school and the plaza
      if (vw < 768) {
        const c = iso(mid, mid - 0.6 * K)
        return { cx: c.x - 70 * K, cy: c.y - 60 * K, s: Math.max(minS, vw / 490) }
      }
      if (shape === "planet") {
        // desktop: the whole little planet, underside included
        const c = iso(mid, mid)
        return { cx: c.x, cy: c.y + 70 * K, s: Math.max(minS, Math.min(vw / (1250 * K), vh / (980 * K))) }
      }
      // desktop: most of the island
      const c = iso(mid, mid - 0.6 * K)
      return { cx: c.x, cy: c.y - 20 * K, s: Math.max(minS, Math.min(vw / (1250 * K), vh / (760 * K))) }
    },
    onTap: (t, world) => {
      if (buildRef.current) return paintRef.current(world, "tap")
      const k = decorAt(t)
      if (k && !movingRef.current && !editingRef.current) {
        // anything built: a tap picks it (then a drag from it carries it, see grabDecor)
        sfx("select")
        setSelectedId(null)
        setDecorSel({ key: k, row: false })
        return
      }
      setDecorSel(null)
      if (movingRef.current) placeRef.current(world, "tap")
      else if (editingRef.current) pickRef.current(idFrom(t))
      else selectRef.current(idFrom(t))
    },
    // move mode: a press on the lifted tower drags it instead of panning the map
    grab: (t) =>
      // building: a tap places (one decoration, one wall or road tile) and a drag moves the town to look for a
      // spot — except a drag that starts ON a tile of the item being built, which extends its row from there,
      // and, with the eraser, a drag that starts on something built, which erases along the way
      (!!buildRef.current && buildGrab(t)) ||
      (!buildRef.current &&
        // what is picked (a decoration, a tile or a row): carried by the drag
        ((!movingRef.current && !editingRef.current && grabDecor(t)) ||
          (!!movingRef.current && idFrom(t) === movingRef.current.id) ||
          // the game app: the selected tower is picked up straight away, no « Déplacer » first
          (framed && !editingRef.current && !!selIdRef.current && idFrom(t) === selIdRef.current && byIdRef.current.get(selIdRef.current)?.kind === "tower"))),
    onGrab: (world, phase) => buildRef.current ? paintRef.current(world, phase) : decorDragRef.current ? decorMoveRef.current(world, phase) : (dragRef.current || (framed && !movingRef.current) ? quickDragRef.current(world, phase) : placeRef.current(world, phase)),
    onHover: (t) => {
      const id = idFrom(t)
      setHoveredId((prev) => (prev === id ? prev : id))
    },
    onView: ({ townVisible, angle }) => {
      setAway(townVisible ? null : angle)
      if (!townVisible) setTouched(true) // they found the drag — the hint can go
    },
  })

  const select = useCallback(
    (id: string | null) => {
      if (!id) {
        if (selectedId) sfx("deselect")
        setSelectedId(null)
        return
      }
      const b = byId.get(id)
      if (!b) return
      sfx("select")
      setSelectedId(id)
      setTouched(true)
      // the game app: the screen stays where it is (no card to make room for)
      if (framed) return
      // keep the building in the part of the screen the card does not cover
      const { w, h } = camera.getSize()
      const a = buildingAnchor(b)
      const region = w < 768 ? { x: 0, y: 64, w, h: h * 0.5 - 64 } : { x: 0, y: 64, w: w - 400, h: h - 64 }
      camera.focus(a.x, a.y, region, w < 768 ? 0.8 : 0)
    },
    [byId, camera, selectedId, framed],
  )
  selectRef.current = select
  const onKeySelect = useCallback((id: string) => selectRef.current(id), [])

  /* ---- move mode */
  const startMove = (b: Building) => {
    setSelectedId(null)
    setMoving({ id: b.id, x: b.x, y: b.y })
    setTouched(true)
  }
  /** Edit mode: a tap on a tower picks it up; other buildings say why they stay. */
  pickRef.current = (id) => {
    const b = id ? byId.get(id) : null
    if (!b) return
    if (b.kind !== "tower") {
      sfx("blocked")
      say(`${b.name.fr} reste à sa place — seules les tours des matières se déplacent`)
      return
    }
    sfx("drag-start")
    startMove(b)
  }
  const toggleEdit = () => {
    setSelectedId(null)
    setMoving(null)
    setEditing((e) => {
      sfx(e ? "toggle-off" : "toggle-on")
      return !e
    })
    setTouched(true)
  }
  /** Put the lifted tower under the pointer (its footprint centred on it), snapped to the grid. */
  placeRef.current = (world, how) => {
    const m = movingRef.current
    const b = m && byId.get(m.id)
    if (!m || !b) return
    const g = toGrid(world.x, world.y)
    const x = Math.min(N - b.w, Math.max(0, Math.floor(g.x - b.w / 2 + 0.5)))
    const y = Math.min(N - b.h, Math.max(0, Math.floor(g.y - b.h / 2 + 0.5)))
    if (x !== m.x || y !== m.y) setMoving({ id: m.id, x, y })
    if (how === "move") return
    const ok = spotFree(shape, buildings.filter((o) => o.id !== b.id), x, y, b.w, b.h, builtAt)
    sfx(ok ? (how === "end" ? "drop" : "snap") : "invalid-drop")
  }
  /**
   * The game app: press the selected tower and drag — it lifts as soon as it leaves its tile, follows the
   * finger (keeping the point where it was grabbed), and lands on release: on free grass it stays there,
   * anywhere else it slides back. No « Valider » bar.
   */
  quickDragRef.current = (world, phase) => {
    const g = toGrid(world.x, world.y)
    const d = dragRef.current
    if (!d) {
      const b = selIdRef.current ? byId.get(selIdRef.current) : null
      if (!b || phase === "end") return
      dragRef.current = { id: b.id, ox: g.x - (b.x + b.w / 2), oy: g.y - (b.y + b.h / 2), x: b.x, y: b.y, moved: false }
      return
    }
    const b = byId.get(d.id)
    if (!b) return
    if (phase === "move") {
      const x = Math.min(N - b.w, Math.max(0, Math.floor(g.x - d.ox - b.w / 2 + 0.5)))
      const y = Math.min(N - b.h, Math.max(0, Math.floor(g.y - d.oy - b.h / 2 + 0.5)))
      if (x === d.x && y === d.y) return
      if (!d.moved) sfx("drag-start")
      dragRef.current = { ...d, x, y, moved: true }
      setMoving({ id: d.id, x, y })
      setTouched(true)
      return
    }
    dragRef.current = null
    if (!d.moved) return
    const ok = spotFree(shape, buildings.filter((o) => o.id !== d.id), d.x, d.y, b.w, b.h, builtAt)
    if (ok) {
      const home = BUILDINGS.find((o) => o.id === d.id)
      if (home && home.x === d.x && home.y === d.y) unmoveTower(year, d.id)
      else moveTower(year, d.id, { x: d.x, y: d.y })
      sfx("drop")
    } else {
      sfx("invalid-drop")
      say(framed ? "ما تنجمش تحطّها هنا · رجعت لبلاصتها" : "Pas ici : la tour revient à sa place")
    }
    setMoving(null)
  }

  /**
   * Build mode: the finger lays the shop item. Roads, paths and walls go down tile by tile under a drag (each
   * new tile paid as it is laid); a decoration follows the finger and lands where it is let go (or where a tap
   * says). With the eraser, the same gestures take things back and return their coins. A tile under a tower,
   * already holding something else, or past the town's edge is refused; so is one the coins can't pay for.
   */
  /** Lays (or refuses) the build item on one tile; false when the coins ran out, so a row stops there. */
  const layOne = (bd: { item: ShopItem }, gx: number, gy: number, how: "tap" | "move" | "end"): boolean => {
    const key = cellKey(gx, gy)
    const store = useTownDecor.getState()
    const here = store.cells[key]
    if (here === bd.item.id) return true
    const inside = gx >= 0 && gy >= 0 && gx < N && gy < N
    const underTower = buildings.some((b) => gx >= b.x && gx < b.x + b.w && gy >= b.y && gy < b.y + b.h)
    if (!inside || underTower || here) {
      sfx("invalid-drop")
      if (how !== "move" && inside) say(underTower ? "هنا فمّا برج" : "الخانة هاذي فيها حاجة — امسحها بالممحاة")
      return true
    }
    if (!store.build(key, bd.item.id)) {
      sfx("blocked")
      say("ما عندكش عملات كافية")
      return false
    }
    sfx(bd.item.layer === "prop" ? "purchase" : "snap")
    return true
  }

  /**
   * A row being laid (roads, paths, walls, hedges, fences), the city-builder way: the drag is locked to one
   * axis of the grid from where it started, so a row is straight along the diagonal even when the finger
   * wanders, and every tile between is filled (no gaps when the finger moves fast). Pulling clearly sideways
   * (2 tiles off the row) turns a corner: a new row starts from the current end along the other axis.
   */
  const rowRef = useRef<{ ax: number; ay: number; axis: "x" | "y" | null; ex: number; ey: number; dead: boolean; ox: number; oy: number } | null>(null)

  paintRef.current = (world, how) => {
    const bd = buildRef.current
    if (!bd) return
    const g = toGrid(world.x, world.y)
    const gx = Math.floor(g.x)
    const gy = Math.floor(g.y)
    const inside = gx >= 0 && gy >= 0 && gx < N && gy < N
    const key = cellKey(gx, gy)
    const store = useTownDecor.getState()
    const here = store.cells[key]
    const underTower = buildings.some((b) => gx >= b.x && gx < b.x + b.w && gy >= b.y && gy < b.y + b.h)
    const ok = inside && !underTower && (bd.erase ? !!here : !here || here === bd.item.id)

    // roads and walls: a straight row (with corners), gap-free
    if (!bd.erase && bd.item.layer !== "prop") {
      if (how === "tap") {
        rowRef.current = null
        setCursor(inside ? { x: gx, y: gy, ok } : null)
        if (inside) layOne(bd, gx, gy, how)
        return
      }
      let row = rowRef.current
      if (!row) {
        const start = rowStartRef.current?.split(",").map(Number)
        rowStartRef.current = null
        const [sx, sy] = start ?? [gx, gy]
        if (!start && !inside) return
        // ox / oy: how far the finger's tile is from the start tile (pressed high on a wall's post), kept off the row
        row = rowRef.current = { ax: sx, ay: sy, axis: null, ex: sx, ey: sy, dead: false, ox: gx - sx, oy: gy - sy }
        if (!layOne(bd, sx, sy, how)) row.dead = true
      }
      for (let turns = 0; turns < 4 && !row.dead; turns++) {
        const dx = gx - row.ox - row.ax
        const dy = gy - row.oy - row.ay
        if (!row.axis) {
          if (dx === 0 && dy === 0) break
          row.axis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y"
        }
        const along = row.axis === "x" ? dx : dy
        const side = row.axis === "x" ? dy : dx
        // lay from the current end out to the finger's projection on the row
        const tx = row.axis === "x" ? row.ax + along : row.ax
        const ty = row.axis === "y" ? row.ay + along : row.ay
        const step = Math.sign(row.axis === "x" ? tx - row.ex : ty - row.ey)
        while (step && (row.ex !== tx || row.ey !== ty)) {
          if (row.axis === "x") row.ex += step
          else row.ey += step
          if (!layOne(bd, row.ex, row.ey, "move")) {
            row.dead = true
            break
          }
        }
        if (Math.abs(side) < 2) break
        // turn the corner from the row's end
        row.ax = row.ex
        row.ay = row.ey
        row.axis = row.axis === "x" ? "y" : "x"
      }
      setCursor({ x: row.ex, y: row.ey, ok: !row.dead })
      if (how === "end") rowRef.current = null
      return
    }

    if (how === "end") lastCell.current = null
    setCursor(inside ? { x: gx, y: gy, ok } : null)
    // a decoration is placed by a tap (a drag pans the town, see `grab`)
    if (!bd.erase && bd.item.layer === "prop" && how === "move") return
    if (how !== "tap" && how !== "end" && lastCell.current === key) return
    if (bd.erase) lastCell.current = how === "end" ? null : key
    if (!inside) return
    if (bd.erase) {
      if (!here) return
      store.erase(key)
      sfx("delete")
      return
    }
    layOne(bd, gx, gy, how)
  }
  /** Carrying a built decoration: the ghost follows the finger tile by tile; let go on a free tile to move it. */
  decorMoveRef.current = (world, phase) => {
    const d = decorDragRef.current
    if (!d) return
    const g = toGrid(world.x, world.y)
    if (d.fx === undefined || d.fy === undefined) {
      decorDragRef.current = { ...d, fx: Math.floor(g.x), fy: Math.floor(g.y) }
      return
    }
    const dx = Math.floor(g.x) - d.fx
    const dy = Math.floor(g.y) - d.fy
    const cells = useTownDecor.getState().cells
    let blocker = ""
    for (const k of d.keys) {
      const t = shift(k, dx, dy)
      const tk = cellKey(t.x, t.y)
      if (t.x < 0 || t.y < 0 || t.x >= N || t.y >= N) blocker ||= "edge"
      else if (buildings.some((b) => t.x >= b.x && t.x < b.x + b.w && t.y >= b.y && t.y < b.y + b.h)) blocker = "tower"
      else if (cells[tk] && !d.keys.includes(tk)) blocker ||= "full"
    }
    const ok = !blocker
    const moved = d.moved || dx !== 0 || dy !== 0
    if (moved && !d.moved) {
      sfx("drag-start")
      setSelectedId(null)
    }
    const next = { ...d, dx, dy, ok, moved }
    if (phase === "move") {
      const same = dx === d.dx && dy === d.dy && ok === d.ok && moved === d.moved
      decorDragRef.current = next
      if (!same) setDecorDrag(moved ? next : null)
      return
    }
    decorDragRef.current = null
    setDecorDrag(null)
    const [k0] = d.keys
    const key = cellKey(d.sx, d.sy)
    if (!moved) {
      sfx("select")
      setSelectedId(null)
      setDecorSel((cur) => (cur && d.keys.includes(cur.key) ? cur : { key, row: false }))
      return
    }
    if (!ok) {
      sfx("invalid-drop")
      if (blocker !== "edge") say(blocker === "tower" ? "هنا فمّا برج" : "الخانة هاذي فيها حاجة")
      return
    }
    if (!dx && !dy) return
    useTownDecor.getState().moveMany(d.keys, dx, dy)
    sfx("drop")
    const t = shift(decorSel && d.keys.includes(decorSel.key) ? decorSel.key : k0, dx, dy)
    setDecorSel((cur) => ({ key: cellKey(t.x, t.y), row: !!cur?.row && d.keys.length > 1 }))
  }
  const removeDecor = (keys: string[]) => {
    const store = useTownDecor.getState()
    for (const k of keys) store.erase(k)
    sfx("delete")
    setDecorSel(null)
  }

  /** « تصاميم »: lay a ready-made design round the towers, in one go. */
  const applyDesign = (d: TownDesign, cells: Record<string, string>) => {
    if (!useTownDecor.getState().replaceAll(cells)) {
      sfx("blocked")
      return
    }
    setBuildOpen(false)
    setDecorSel(null)
    setSelectedId(null)
    setTouched(true)
    sfx(d.style ? "purchase" : "refund")
    say(d.style ? `تبنات « ${d.ar} » · تنجم تحرّك ولا تنحّي كل حاجة` : "المدينة فرغت · رجعتلك فلوسك")
  }
  const towerRects = useMemo(() => buildings.map(({ x, y, w, h }) => ({ x, y, w, h })), [buildings])

  const startBuild = (item: ShopItem) => {
    setDecorSel(null)
    setBuildOpen(false)
    setSelectedId(null)
    setMoving(null)
    setEditing(false)
    setBuild({ item, erase: false })
    setTouched(true)
  }
  const endBuild = () => {
    sfx("success")
    setBuild(null)
    setCursor(null)
    lastCell.current = null
    rowRef.current = null
  }

  const [barShake, setBarShake] = useState(0)
  const confirmMove = () => {
    if (!moving || !movingB) return
    if (!movingOk) {
      sfx("blocked")
      setBarShake((n) => n + 1)
      return
    }
    const home = BUILDINGS.find((b) => b.id === moving.id)
    if (home && home.x === moving.x && home.y === moving.y) unmoveTower(year, moving.id)
    else moveTower(year, moving.id, { x: moving.x, y: moving.y })
    sfx("success")
    say(`${movingB.name.fr} a une nouvelle place`)
    setMoving(null)
  }
  const cancelMove = () => {
    sfx("cancel")
    setMoving(null)
  }
  const homeMove = () => {
    const home = moving && BUILDINGS.find((b) => b.id === moving.id)
    if (!home) return
    sfx("snap")
    setMoving({ id: home.id, x: home.x, y: home.y })
  }
  // keyboard: arrows nudge the tower a tile along the grid, Enter puts it down, Escape gives up
  const moveKeys = useRef({ confirmMove, cancelMove })
  moveKeys.current = { confirmMove, cancelMove }
  useEffect(() => {
    if (!moving) return
    const onKey = (e: KeyboardEvent) => {
      const step: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }
      if (step[e.key]) {
        e.preventDefault()
        setMoving((m) => {
          const b = m && byId.get(m.id)
          if (!m || !b) return m
          const [dx, dy] = step[e.key]
          return { id: m.id, x: Math.min(N - b.w, Math.max(0, m.x + dx)), y: Math.min(N - b.h, Math.max(0, m.y + dy)) }
        })
      } else if (e.key === "Enter") {
        e.preventDefault()
        moveKeys.current.confirmMove()
      } else if (e.key === "Escape") moveKeys.current.cancelMove()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [moving, byId])
  useEffect(() => {
    if (!editing || moving) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditing(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [editing, moving])

  useEffect(() => {
    if (!selectedId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") select(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [selectedId, select])

  /* ---- upgrade: display rules only (max level, the school's cap, the arena's gate) */
  const upgradeOf = (b: Building): UpgradeState => {
    const school = byId.get(SCHOOL_ID)!
    if (b.level >= b.maxLevel) return { kind: "max", label: "Niveau max" }
    if (b.unlockAt && b.level === 0 && schoolLevel < b.unlockAt)
      return { kind: "gate", label: "Construire", reason: `Le chantier démarre quand ${school.name.fr} atteint le niveau ${b.unlockAt}.` }
    if (b.id !== SCHOOL_ID && b.level + 1 > schoolLevel)
      return { kind: "cap", label: "Améliorer", reason: `Améliore d'abord ${school.name.fr} : son niveau (${schoolLevel}) plafonne la ville.` }
    // a subject tower at level 0 is the old tower: it is restored, not built
    return { kind: "ok", label: b.level === 0 ? (b.kind === "tower" ? "Restaurer" : "Construire") : `Améliorer · niv. ${b.level + 1}` }
  }

  const upgrade = (b: Building): boolean => {
    const st = upgradeOf(b)
    if (st.kind !== "ok") {
      sfx("blocked")
      if (st.kind !== "max") say(st.reason)
      return false
    }
    setLevels((l) => ({ ...l, [b.id]: l[b.id] + 1 }))
    sfx("level-up")
    say(b.level === 0 ? (b.kind === "tower" ? `${b.name.fr} est restaurée !` : `${b.name.fr} est construit !`) : `${b.name.fr} passe au niveau ${b.level + 1}`)
    return true
  }

  const entering = params.get("entrer")
  const enterB = entering ? byId.get(entering) ?? null : null
  const leave = () => {
    if (location.key !== "default") navigate(-1)
    else setParams({}, { replace: true })
  }

  return (
    <div
      lang="fr"
      dir="ltr"
      // overflow-CLIP, not hidden: a hidden box still scrolls when the browser brings a focused
      // element into view (the tapped building), which slid the « Entrer » overlay off the screen.
      // The camera owns all movement, so this box must never scroll.
      className={cn(shape === "flat" ? "map-land-bg" : "map-space-bg", "relative w-full overflow-clip", framed ? "h-full" : "h-dvh")}
      // in the phone frame the safe areas are the frame's insets (MobileGameLayout)
      style={framed ? ({ "--sai-top": "var(--gs-top)", "--sai-bottom": "var(--gs-bottom)" } as CSSProperties) : undefined}
    >
      {/* the map */}
      <div ref={camera.viewportRef} className="map-viewport absolute inset-0" tabIndex={0} aria-label="Ville — glisser pour explorer, molette ou pincer pour zoomer">
        <div ref={camera.worldRef} className="map-world">
          <SpaceLayer shape={shape} />
          <TownMap
            shape={shape}
            buildings={buildings}
            selectedId={selectedId}
            hoveredId={isMobile || moving ? null : hoveredId}
            onKeySelect={onKeySelect}
            movingId={moving?.id ?? null}
            ghost={ghost}
            decor={shape === "flat" ? shownDecor : undefined}
            decorMarks={decorMarks}
          />
        </div>
      </div>

      {/* top bar */}
      <header
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start gap-2 px-3 pt-[max(0.75rem,var(--sai-top))] md:gap-3 md:px-5 md:pt-5"
        style={framed ? { paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 12px)", paddingTop: "calc(var(--gs-top) + 8px)" } : undefined}
      >
        {/* the game app shows neither the way back nor the title: only the town and its programme */}
        {!framed && (
        <Link to={back} data-uisfx="back" aria-label="Retour au jeu" className={cn(gBtn, "pointer-events-auto size-12 shrink-0 rounded-full p-0")}>
          <ChevronLeft className="size-6" />
        </Link>
        )}
        {!framed && (
        <div className="pointer-events-auto flex min-w-0 items-center gap-3 rounded-full border-2 border-v2-ink/10 bg-v2-surface/95 py-1.5 pe-2 ps-4 backdrop-blur">
          <div className="min-w-0 leading-tight">
            <h1 className="truncate font-display text-[calc(12px*var(--ts))] font-bold text-v2-ink">
              Ma ville{" "}
              <span dir="rtl" lang="ar" className="font-sans text-[calc(9px*var(--ts))] font-bold text-v2-ink-2">
                · مدينتي
              </span>
            </h1>
          </div>
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-v2-cta px-3 py-1.5 text-[calc(8px*var(--ts))] font-extrabold text-v2-on-cta shadow-[inset_0_-2px_0_var(--v2-edge-cta,#5bcd3f)]" title="Somme des niveaux des bâtiments">
            Niv. ville <span className="tabular-nums">{townLevel}</span>
          </span>
        </div>
        )}
        {/* the programme this town is built from: one tower per exam subject. On /map, pick any filière to preview it.
            The game app shows no top bar at all. */}
        {!framed && (
        <label className="pointer-events-auto flex min-w-0 items-center gap-2 rounded-full border-2 border-v2-ink/10 bg-v2-surface/95 py-1.5 pe-2 ps-3 backdrop-blur">
          <span className="shrink-0 text-[calc(7px*var(--ts))] font-bold uppercase tracking-[.08em] text-v2-ink-2">Programme</span>
            <select
              value={year}
              onChange={(e) => {
                setYear(e.target.value)
                setSelectedId(null)
                sfx("select")
              }}
              dir="rtl"
              lang="ar"
              aria-label="Programme (année et section)"
              className="min-w-0 max-w-[14rem] cursor-pointer truncate bg-transparent font-sans text-[calc(8.5px*var(--ts))] font-extrabold text-v2-ink outline-none"
            >
              {PROGRAMME_YEARS.map((id) => (
                <option key={id} value={id}>
                  {YEAR_NAME.get(id) ?? id}
                </option>
              ))}
            </select>
        </label>
        )}
      </header>

      {/* zoom controls — top end on phones (the sheet owns the bottom), bottom end on desktop; none in the game
          app (pinch and drag do it) */}
      {!framed && (
      <div
        className="absolute end-3 top-[calc(max(0.75rem,var(--sai-top))+4rem)] z-20 flex flex-col gap-2.5 md:bottom-6 md:end-6 md:top-auto"
        style={framed ? { top: "auto", right: "calc(var(--gs-right) + 12px)", bottom: "calc(var(--gs-bottom) + 10px)" } : undefined}
      >
        <button type="button" onClick={camera.zoomIn} data-uisfx="press" aria-label="Zoomer" className={cn(gBtn, "size-12 rounded-2xl p-0")}>
          <Plus className="size-5" strokeWidth={2.75} />
        </button>
        <button type="button" onClick={camera.zoomOut} data-uisfx="press" aria-label="Dézoomer" className={cn(gBtn, "size-12 rounded-2xl p-0")}>
          <Minus className="size-5" strokeWidth={2.75} />
        </button>
        <button type="button" onClick={camera.recenter} data-uisfx="snap" aria-label="Recentrer la ville" title="Recentrer" className={cn(gBtn, "size-12 rounded-2xl p-0")}>
          <LocateFixed className="size-5" />
        </button>
        {/* « Aménager »: move the subject towers — lime while the mode is on */}
        <button
          type="button"
          onClick={toggleEdit}
          aria-pressed={editing}
          aria-label="Aménager la ville — déplacer les tours"
          title="Aménager la ville"
          className={cn(editing ? gCta : gBtn, "size-12 rounded-2xl p-0")}
        >
          <Move className="size-5" strokeWidth={editing ? 2.75 : 2} />
        </button>
      </div>
      )}

      {/* first-visit hint */}
      {!framed && !touched && !selected && !moving && !editing && away === null && (
        <p className="pointer-events-none absolute inset-x-0 bottom-[max(1.25rem,calc(var(--sai-bottom)+0.75rem))] z-10 flex justify-center px-4">
          <span className="flex items-center gap-2 rounded-full border-2 border-v2-ink/10 bg-v2-surface/95 px-4 py-2.5 text-[calc(8.5px*var(--ts))] font-semibold text-v2-ink shadow-[0_6px_20px_rgb(21_58_45/0.12)] motion-safe:animate-[game-float_3s_ease-in-out_infinite]">
            <Hand className="size-4 text-v2-brand" />
            {framed ? (
              <span>Touche un bâtiment · glisse pour explorer · pince pour zoomer</span>
            ) : (
              <>
                <span className="md:hidden">Touche un bâtiment · glisse pour explorer</span>
                <span className="hidden md:inline">Clique sur un bâtiment · glisse pour explorer · molette pour zoomer</span>
              </>
            )}
          </span>
        </p>
      )}

      {/* out in space: the way home, its arrow pointing at the town */}
      {away !== null && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 z-30 flex justify-center px-4",
            selected && isMobile ? "top-[calc(max(0.75rem,var(--sai-top))+4rem)]" : "bottom-[max(1.25rem,calc(var(--sai-bottom)+0.75rem))]",
          )}
        >
          <button
            type="button"
            onClick={camera.recenter}
            data-uisfx="snap"
            className={cn(gCta, "pointer-events-auto h-12 gap-2.5 px-5 text-[calc(9.5px*var(--ts))] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-200")}
          >
            <Navigation2 className="size-5 shrink-0 transition-transform duration-300" style={{ transform: `rotate(${away + Math.PI / 2}rad)` }} fill="currentColor" aria-hidden />
            Retour à ma ville
            <span dir="rtl" lang="ar" className="font-sans opacity-75">
              · مدينتي
            </span>
          </button>
        </div>
      )}

      {/* the game app's HUD: avatar, resources, shop, study, build — around the town, never over its middle */}
      {framed && !enterB && !build && !decorSel && (
        <GameHud
          level={townLevel}
          coins={coins}
          onShop={() => {
            setSelectedId(null)
            setBooksOpen(true)
          }}
          onSoon={(what) => say(`${what} — قريباً`)}
          onBuild={() => {
            setSelectedId(null)
            setBuildOpen(true)
          }}
          onStudy={() => {
            setSelectedId(null)
            setStudyOpen(true)
          }}
          onChat={() => {
            setSelectedId(null)
            setChatOpen(true)
          }}
          onRoom={() => {
            setSelectedId(null)
            setRoomOpen(true)
          }}
          onProfile={() => {
            setSelectedId(null)
            setProfileOpen(true)
          }}
          onCalendar={() => {
            setSelectedId(null)
            setCalendarOpen(true)
          }}
        />
      )}

      {/* « نحب نقرا »: the study panel over the left of the town */}
      {framed && studyOpen && !enterB && (
        <StudyPanel
          towers={buildings.filter((b) => b.kind === "tower")}
          yearId={year}
          onEnter={(id) => {
            setStudyOpen(false)
            setParams({ entrer: id })
          }}
          onClose={() => setStudyOpen(false)}
        />
      )}

      {/* « الشات »: the administration, study groups and teachers, over the left of the town */}
      {framed && chatOpen && !enterB && <ChatPanel onSay={say} onClose={() => setChatOpen(false)} />}

      {/* « نقراو مع بعضنا »: the study rooms — make one or enter with a code (loaded on first open) */}
      {framed && roomOpen && !enterB && (
        <Suspense fallback={null}>
          <RoomLayer yearId={year} onSay={say} onClose={() => setRoomOpen(false)} />
        </Suspense>
      )}

      {/* the avatar: the student's profile and settings, a window over the town */}
      {framed && profileOpen && !enterB && <ProfilePanel level={townLevel} yearId={year} onSay={say} onClose={() => setProfileOpen(false)} />}

      {/* « Shop »: the Wael books — the waeldocuments.com catalogue, its pages, a bag (loaded on first open) */}
      {framed && booksOpen && !enterB && (
        <Suspense fallback={null}>
          <BooksPanel yearId={year} onSay={say} onClose={() => setBooksOpen(false)} />
        </Suspense>
      )}

      {/* « طوّر مدينتك »: roads, walls, decorations and ready-made designs to build the town with */}
      {framed && buildOpen && !enterB && <ShopPanel onPick={startBuild} onDesign={applyDesign} towers={towerRects} n={N} onClose={() => setBuildOpen(false)} />}

      {/* build mode: the item, the coins left, the eraser, back to the shop, done */}
      {framed && build && !enterB && (
        <BuildBar
          item={build.item}
          erase={build.erase}
          coins={coins}
          onErase={() => {
            sfx(build.erase ? "toggle-off" : "toggle-on")
            setBuild({ ...build, erase: !build.erase })
          }}
          onShop={() => {
            sfx("open")
            setBuild(null)
            setCursor(null)
            setBuildOpen(true)
          }}
          onDone={endBuild}
        />
      )}

      {framed && decorSel && selKeys.length > 0 && !build && !enterB && (
        <DecorBar
          item={ITEM.get(decorCells[decorSel.key])!}
          count={selKeys.length}
          row={decorSel.row}
          rowSize={rowOf(decorCells, decorSel.key).length}
          onRow={() => {
            sfx(decorSel.row ? "toggle-off" : "toggle-on")
            setDecorSel({ ...decorSel, row: !decorSel.row })
          }}
          onRemove={() => removeDecor(selKeys)}
          onClose={() => {
            sfx("deselect")
            setDecorSel(null)
          }}
        />
      )}

      {/* the calendar button: the month's séances */}
      {framed && calendarOpen && !enterB && <CalendarPanel yearId={year} onSay={say} onClose={() => setCalendarOpen(false)} />}

      {/* the game app: no card — the selected tower's name and its two actions, bottom centre */}
      {framed && selected && !moving && !editing && !build && (
        <TowerActions
          b={selected}
          upgrade={upgradeOf(selected)}
          onEnter={() => setParams({ entrer: selected.id })}
          onUpgrade={() => upgrade(selected)}
        />
      )}

      {selected && !framed && (
        <BuildingPanel
          key={selected.id}
          b={selected}
          upgrade={upgradeOf(selected)}
          onUpgrade={() => upgrade(selected)}
          onEnter={() => setParams({ entrer: selected.id })}
          onClose={() => select(null)}
          onMove={selected.kind === "tower" ? () => startMove(selected) : undefined}
        />
      )}

      {/* edit mode, nothing lifted: what to do, and the way out */}
      {editing && !movingB && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[max(1rem,calc(var(--sai-bottom)+0.5rem))] z-40 flex justify-center px-3"
          style={framed ? { bottom: "calc(var(--gs-bottom) + 10px)", paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 76px)" } : undefined}
        >
          <div
            role="group"
            aria-label="Aménager la ville"
            className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-[22px] border-2 border-v2-ink/10 bg-v2-surface/95 p-2 ps-3.5 shadow-[0_10px_28px_rgb(21_58_45/0.18)] backdrop-blur motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-200"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-v2-cta text-v2-on-cta">
              <Move className="size-5" />
            </span>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-[calc(9px*var(--ts))] font-extrabold text-v2-ink">
                Aménager la ville{" "}
                <span dir="rtl" lang="ar" className="font-sans text-v2-ink-2">
                  · رتّب مدينتك
                </span>
              </p>
              <p className="text-[calc(7.8px*var(--ts))] font-semibold text-v2-ink-2">Touche une tour pour la déplacer</p>
            </div>
            <button type="button" onClick={toggleEdit} className={cn(gCta, "h-11 shrink-0 gap-1.5 px-4 text-[calc(9px*var(--ts))]")}>
              <Check className="size-5" strokeWidth={3} /> Terminer
            </button>
          </div>
        </div>
      )}

      {/* move mode: what to do, whether the spot works, and the three ways out */}
      {movingB && !dragRef.current && (
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[max(1rem,calc(var(--sai-bottom)+0.5rem))] z-40 flex justify-center px-3"
          style={framed ? { bottom: "calc(var(--gs-bottom) + 10px)", paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 76px)" } : undefined}
        >
          <div
            key={barShake}
            role="group"
            aria-label={`Déplacer ${movingB.name.fr}`}
            className={cn(
              "pointer-events-auto flex w-full max-w-xl flex-wrap items-center gap-x-3 gap-y-2 rounded-[22px] border-2 border-v2-ink/10 bg-v2-surface/95 p-2 ps-3.5 shadow-[0_10px_28px_rgb(21_58_45/0.18)] backdrop-blur motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-200",
              barShake > 0 && "map-shake",
            )}
          >
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl", movingOk ? "bg-v2-cta text-v2-on-cta" : "bg-v2-live-soft text-v2-live-strong")}>
              <Move className="size-5" />
            </span>
            <div className="min-w-0 flex-1 basis-44 leading-tight" aria-live="polite">
              <p className="truncate text-[calc(9px*var(--ts))] font-extrabold text-v2-ink">
                Déplacer · <bdi dir="rtl" lang="ar">{movingB.name.ar}</bdi>
              </p>
              <p className={cn("text-[calc(7.8px*var(--ts))] font-semibold", movingOk ? "text-v2-ink-2" : "text-v2-live-strong")}>
                {movingOk ? (isMobile || framed ? "Glisse la tour ou touche une case" : "Glisse la tour, touche une case ou utilise les flèches") : "Pas ici : choisis de l'herbe ou la place, loin des routes et des bâtiments"}
              </p>
            </div>
            <div className="ms-auto flex shrink-0 items-center gap-2">
              <button type="button" onClick={homeMove} aria-label="Remettre à sa place d'origine" title="Remettre à sa place" className={cn(gBtn, "size-11 rounded-2xl p-0")}>
                <RotateCcw className="size-5" />
              </button>
              <button type="button" onClick={cancelMove} aria-label="Annuler" title="Annuler" className={cn(gBtn, "size-11 rounded-2xl p-0")}>
                <X className="size-5" />
              </button>
              <button
                type="button"
                onClick={confirmMove}
                aria-disabled={!movingOk || undefined}
                className={cn(gCta, "h-11 gap-1.5 px-4 text-[calc(9px*var(--ts))]", !movingOk && "bg-v2-ink/10 text-v2-ink-2 shadow-[0_4px_0_rgb(23_46_91/0.14)]")}
              >
                <Check className="size-5" strokeWidth={3} /> Valider
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div key={toast.id} role="status" className="pointer-events-none absolute inset-x-0 top-[calc(max(0.75rem,var(--sai-top))+4rem)] z-[70] flex justify-center px-16 md:top-6">
          <div className="flex max-w-md items-center gap-2.5 rounded-full border-2 border-v2-ink/10 bg-v2-surface px-4 py-2.5 text-[calc(8.5px*var(--ts))] font-semibold text-v2-ink shadow-[0_8px_24px_rgb(21_58_45/0.16)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-3 motion-safe:duration-200">
            <CheckCircle2 className="size-5 shrink-0 text-[var(--v2-edge-cta,#5bcd3f)]" />
            {toast.text}
          </div>
        </div>
      )}

      {/* a subject tower: you walk in and you're inside it (TowerInside); other buildings keep the placeholder */}
      {enterB &&
        (enterB.kind === "tower" ? (
          <TowerInside b={enterB} yearId={year} framed={framed} onBack={leave} />
        ) : (
          <Interior b={enterB} onBack={leave} framed={framed} />
        ))}
    </div>
  )
}

/**
 * The game app's selection, as a city-builder shows it: the building's name and level in outlined game text,
 * and under it its actions as square tiles at the bottom centre — « ادخل » (a 3D door) and the upgrade
 * « طوّر » / « رمّم » / « ابني » (the hammer; dimmed when a rule holds it, a
 * press then says why).
 */

function TowerActions({ b, upgrade, onEnter, onUpgrade }: { b: Building; upgrade: UpgradeState; onEnter: () => void; onUpgrade: () => void }) {
  const can = upgrade.kind === "ok"
  const verb = b.level === 0 ? (b.kind === "tower" ? "رمّم" : "ابني") : "طوّر"
  return (
    <div className="pointer-events-none absolute inset-x-0 z-40 flex flex-col items-center gap-1.5 px-3" style={{ bottom: "calc(var(--gs-bottom) + 8px)" }}>
      {/* the selected building's name and level, in chunky outlined game text (no pill), as a city-builder does */}
      <p
        key={`name-${b.id}`}
        dir="rtl"
        lang="ar"
        className="text-[calc(10.5px*var(--ts))] font-black text-white [-webkit-text-stroke:3.5px_#172e5b] [paint-order:stroke_fill] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-150"
      >
        {b.name.ar} <span className="tabular-nums">(المستوى {b.level})</span>
      </p>
      {/* square cream tiles, a 3D icon filling each, the label in outlined text at its foot */}
      <div key={b.id} dir="rtl" className="pointer-events-auto flex items-end gap-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-200">
        <ActionTile icon={enterIcon} label="ادخل" sound="open" onClick={onEnter} />
        {upgrade.kind !== "max" && (
          <ActionTile icon={buildIcon} label={verb} dim={!can} onClick={onUpgrade} />
        )}
      </div>
    </div>
  )
}

/**
 * One action of the selected building — a square tile, smaller than the corner buttons (64 px) and see-through
 * (the cream at 55 % over a blur), a 2 px navy outline, the 3D icon in the middle, the label outlined at the
 * bottom. Flat (no lip): a press squashes it.
 */
function ActionTile({ icon, label, dim, sound, onClick }: { icon: string; label: string; dim?: boolean; sound?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-uisfx={sound}
      aria-disabled={dim || undefined}
      className={cn(
        "relative flex size-[64px] flex-col items-center justify-end rounded-[12px] border-2 border-[#172e5b] bg-[#fffaf0]/55 pb-1 shadow-[inset_0_2px_0_rgb(255_255_255/.6),0_4px_10px_rgb(0_0_0/.18)] backdrop-blur-sm transition-transform duration-100 active:scale-95",
        // #fffaf0 at 55 % over a blur — the HUD's cream, see-through so the town shows behind the tiles
        dim && "saturate-50 opacity-70",
      )}
    >
      <img src={icon} alt="" aria-hidden draggable={false} className="absolute left-1/2 top-[4px] size-[42px] -translate-x-1/2 select-none object-contain drop-shadow-[0_2px_2px_rgb(0_0_0/.25)]" />
      <span className="relative text-[calc(7.6px*var(--ts))] font-black leading-none text-white [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill]">{label}</span>
    </button>
  )
}

/** « Entrer » — the inside of a building is the next step; a warm placeholder until then. */
/**
 * The build mode's bar, bottom centre (the HUD steps aside): the item and how to lay it, the coins left, the
 * eraser (a toggle: lit when on), « المتجر » to pick something else, the lime « تمّ » to finish. The game's
 * cream tile look; light-theme literals as the HUD: navy #172e5b, cream #fbf3e4, muted #586989, coral #e0584a.
 */
/**
 * What a tap picked: a decoration, or a wall / road tile (« الصف كامل » widens it to its whole row, as Clash of
 * Clans' « select row »). How to move it, « نحّيها » (all the picked tiles go, their coins back) and ✕.
 */
function DecorBar({ item, count, row, rowSize, onRow, onRemove, onClose }: { item: ShopItem; count: number; row: boolean; rowSize: number; onRow: () => void; onRemove: () => void; onClose: () => void }) {
  const sq = "grid size-11 shrink-0 place-items-center rounded-[12px] border-2 border-[#172e5b] shadow-[inset_0_3px_0_rgb(255_255_255/.5)] transition-transform active:scale-95"
  const tiles = item.layer !== "prop"
  return (
    <div className="pointer-events-none absolute inset-x-0 z-40 flex justify-center px-3" style={{ bottom: "calc(var(--gs-bottom) + 10px)", paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 12px)" }}>
      <div
        dir="rtl"
        lang="ar"
        role="group"
        aria-label={item.ar}
        className="pointer-events-auto flex w-full max-w-[520px] items-center gap-2.5 rounded-[18px] border-2 border-[#172e5b] bg-[#fbf3e4] p-1.5 ps-2 text-[#172e5b] shadow-[0_10px_28px_rgb(0_0_0/.3)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-200"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#cfeef5,#f3fbf0)] p-1">
          <Thumb item={item} className="size-full" />
        </span>
        <div className="min-w-0 flex-1 leading-tight" aria-live="polite">
          <p className="truncate text-[calc(9.4px*var(--ts))] font-black">
            {item.ar}
            {count > 1 && <span className="ms-1 tabular-nums text-[#586989]">×{count}</span>}
          </p>
          <p className="truncate text-[calc(7.6px*var(--ts))] font-bold text-[#586989]">{tiles ? "اسحبها باش تحرّكها" : "اسحبها باش تبدّلها بلاصتها"}</p>
        </div>
        {tiles && rowSize > 1 && (
          <button
            type="button"
            onClick={onRow}
            aria-pressed={row}
            className={cn(sq, "flex w-auto gap-1 whitespace-nowrap px-2.5 text-[calc(7.8px*var(--ts))] font-black", row ? "bg-[linear-gradient(#2fc4d6,#0491a5)] text-white" : "bg-white text-[#172e5b]")}
            // the shop's teal when the whole row is picked
          >
            الصف كامل <span className="tabular-nums">×{rowSize}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onRemove}
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#ff8a7a,#e0584a_60%)] px-3 text-[calc(8.4px*var(--ts))] font-black text-white shadow-[inset_0_3px_0_rgb(255_255_255/.4)] transition-transform active:scale-95"
          // #ff8a7a → #e0584a — the brand coral, as the eraser
        >
          <Eraser className="size-5" strokeWidth={2.6} /> نحّيها
          <span className="flex items-center gap-0.5 rounded-full bg-white/90 py-px pe-1.5 ps-0.5 text-[#172e5b] tabular-nums">
            <img src={waelCoin} alt="" aria-hidden className="size-4 select-none" />+{item.price * count}
          </span>
        </button>
        <button type="button" onClick={onClose} aria-label="سكّر" className={cn(sq, "bg-white text-[#172e5b]")}>
          <X className="size-5" strokeWidth={2.8} />
        </button>
      </div>
    </div>
  )
}

function BuildBar({ item, erase, coins, onErase, onShop, onDone }: { item: ShopItem; erase: boolean; coins: number; onErase: () => void; onShop: () => void; onDone: () => void }) {
  const how = erase ? "انقر ولا اسحب على اللي تحب تنحّيه" : item.layer === "prop" ? "انقر باش تحطّها · اسحب باش تتحرّك" : "انقر باش تحطّ · اسحب منها باش تطوّل الصف"
  const sq = "grid size-11 shrink-0 place-items-center rounded-[12px] border-2 border-[#172e5b] shadow-[inset_0_3px_0_rgb(255_255_255/.5)] transition-transform active:scale-95"
  return (
    <div className="pointer-events-none absolute inset-x-0 z-40 flex justify-center px-3" style={{ bottom: "calc(var(--gs-bottom) + 10px)", paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 12px)" }}>
      <div
        dir="rtl"
        lang="ar"
        role="group"
        aria-label={`تبني: ${item.ar}`}
        className="pointer-events-auto flex w-full max-w-[560px] items-center gap-2.5 rounded-[18px] border-2 border-[#172e5b] bg-[#fbf3e4] p-1.5 ps-2 text-[#172e5b] shadow-[0_10px_28px_rgb(0_0_0/.3)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-200"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#cfeef5,#f3fbf0)] p-1">
          {erase ? <Eraser className="size-6 text-[#e0584a]" strokeWidth={2.6} /> : <Thumb item={item} className="size-full" />}
        </span>
        <div className="min-w-0 flex-1 leading-tight" aria-live="polite">
          <p className="truncate text-[calc(9.4px*var(--ts))] font-black">{erase ? "الممحاة" : item.ar}</p>
          <p className="truncate text-[calc(7.6px*var(--ts))] font-bold text-[#586989]">{how}</p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full border-2 border-[#172e5b] bg-white py-0.5 pe-2.5 ps-1 text-[calc(8.4px*var(--ts))] font-black tabular-nums">
          <img src={waelCoin} alt="" aria-hidden className="size-6 select-none" />
          {coins.toLocaleString("fr-FR")}
        </span>
        <button
          type="button"
          onClick={onErase}
          aria-pressed={erase}
          aria-label="الممحاة"
          className={cn(sq, erase ? "bg-[linear-gradient(#ff8a7a,#e0584a_60%)] text-white" : "bg-white text-[#172e5b]")}
          // #ff8a7a → #e0584a — the brand coral: the eraser lit, like the windows' ✕
        >
          <Eraser className="size-5" strokeWidth={2.6} />
        </button>
        <button type="button" onClick={onShop} aria-label="طوّر مدينتك" className={cn(sq, "bg-[linear-gradient(#2fc4d6,#0491a5)] text-white")}>
          {/* the shop's teal, as its HUD tile */}
          <Store className="size-5" strokeWidth={2.6} />
        </button>
        <button type="button" onClick={onDone} className={cn(gCta, "h-11 shrink-0 gap-1.5 rounded-[12px] px-4 text-[calc(9px*var(--ts))]")}>
          <Check className="size-5" strokeWidth={3} /> تمّ
        </button>
      </div>
    </div>
  )
}

function Interior({ b, onBack, framed = false }: { b: Building; onBack: () => void; framed?: boolean }) {
  const ui = KIND_UI[b.kind]
  const l = iso(b.x, b.y + b.h)
  const r = iso(b.x + b.w, b.y)
  const bottom = iso(b.x + b.w, b.y + b.h)
  const top = iso(b.x + b.w / 2, b.y + b.h / 2, topHeight(b))
  const pad = 26
  const vb = `${l.x - pad} ${top.y - pad} ${r.x - l.x + pad * 2} ${bottom.y - top.y + pad * 2}`
  return (
    <div className={cn(framed ? "absolute" : "fixed", "inset-0 z-[65] overflow-y-auto bg-v2-mint-grid motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200")}>
      <div className="mx-auto flex min-h-full max-w-lg flex-col items-center justify-center px-5 pb-[max(2rem,var(--sai-bottom))] pt-[max(2rem,var(--sai-top))] text-center">
        <div className="w-full rounded-[28px] border-2 border-v2-ink/10 bg-v2-surface p-6 shadow-[0_12px_32px_rgb(21_58_45/0.12)]">
          <svg viewBox={vb} className="mx-auto h-44 w-auto max-w-full" aria-hidden style={{ direction: "ltr" }}>
            <polygon points={diamond(b.x - 0.3, b.y - 0.3, b.w + 0.6, b.h + 0.6)} fill={C.grass} />
            <BuildingVisual b={b} />
          </svg>
          <p className="mt-4 text-[calc(7.5px*var(--ts))] font-bold uppercase tracking-[.1em] text-v2-brand-text">{ui.kicker} · niveau {b.level}</p>
          <h1 className="mt-1 font-display text-[calc(18px*var(--ts))] font-bold text-v2-ink">
            <bdi dir="rtl" lang="ar">{b.name.ar}</bdi>
          </h1>
          <p className="text-[calc(9px*var(--ts))] font-semibold text-v2-ink-2">{b.name.fr}</p>
          <p className="mx-auto mt-4 max-w-sm text-[calc(9px*var(--ts))] leading-relaxed text-v2-ink-2">
            L'intérieur arrive bientôt : on y retrouvera {b.subjects.length ? "les contenus de ces matières" : "ton camarade et sa progression"}.
          </p>
          {b.subjects.length > 0 && (
            <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
              {b.subjects.map((s) => (
                <li key={s} className="rounded-full border-2 border-v2-ink/10 px-2.5 py-1 text-[calc(8px*var(--ts))] font-bold text-v2-ink">
                  {s}
                </li>
              ))}
            </ul>
          )}
          <button type="button" onClick={onBack} data-uisfx="back" className={cn(gCta, "mt-6 h-12 w-full px-6 text-[calc(9.5px*var(--ts))]")}>
            <ChevronLeft className="size-5" /> Retour à la ville
          </button>
        </div>
      </div>
    </div>
  )
}
