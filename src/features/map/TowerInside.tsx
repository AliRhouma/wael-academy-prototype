import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronLeft, Clock3, FileText, Lock, PlayCircle, Sparkles, Swords, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useData } from "@/stores/useData"
import { gBtn, gCta } from "@/features/game/shared/ui"
import { Wael3D } from "@/features/game/shared/Wael3D"
import { CloudGate } from "./CloudGate"
import { TowerCrop, subjectBadge, towerArt, towerInside } from "@/features/mobilegame/onboarding/art3d"
import { subjectFillsTower } from "@/features/mobilegame/onboarding/flow"
import { towerInfo, type Building } from "./townLayout"
import { ChapterDoor, DoorWall, WaelDialogue, chapterIcon, preloadHall, towerWall } from "./towerDoors"
import { examVideoPath } from "@/features/student/player/links"
import { inV2 } from "@/features/student-v2/lib"
import studyIcon from "@/assets/hud/study.webp"
import examIcon from "@/assets/hud/exam.webp"
import pdfIcon from "@/assets/hud/pdf.webp"
import startIcon from "@/assets/hud/start.webp"
import videosIcon from "@/assets/hud/recordings.webp"
import waelPeek from "@/assets/characters/web/wael_peek.webp"
import { GameVideoPlayer } from "./GameVideoPlayer"
import { Journey } from "./journey/Journey"
import { journeyFor, tasksOf } from "./journey/content"
import { useJourney } from "./journey/journeyStore"
import type { Chapter, Lesson } from "@/data/types"

/** A tower's « lab »: a Scenario room it opens on (its world — the physics tower's circuit), `lab_<key>.webp`. */
const LABS = import.meta.glob("/src/assets/towers-inside/lab_*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>
const labOf = (key: string) => LABS[`/src/assets/towers-inside/lab_${key}.webp`]
/**
 * A chapter's own room (`chapter_<slug>.webp`, the slug of its programme name — « Le condensateur » →
 * `chapter_condensateur`): وائل inside the chapter's world. A chapter without one keeps its tower's lab.
 */
const CHAPTER_ROOMS = import.meta.glob("/src/assets/towers-inside/chapter_*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>
const chapterRoomOf = (name: string) => {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^(le|la|les|l')\s*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  return CHAPTER_ROOMS[`/src/assets/towers-inside/chapter_${slug}.webp`]
}


/**
 * « Entrer » on a subject tower, from the town — you walk in and you're INSIDE it.
 *
 *  1. the way in: clouds close over the town and part again inside the
 *     tower (CloudGate, Scenario clouds);
 *  2. the hall (its Scenario interior, or the tower's art as a warm blur):
 *     وائل on his plinth welcomes you, and the tower's « doors » are the
 *     chapters of the official programme for your year (chapters seed);
 *     opening one shows what waits behind it (lessons / exercises / quiz —
 *     « قريباً » until the content is in the seed);
 *  3. a level-0 tower (old, not restored) doesn't open: it says so.
 *
 * A tower with a lab (`lab_<key>.webp`, today the physics tower: a room that IS an electric circuit, with a
 * voltmeter and an ammeter) opens on it first: وائل stands in the room and two gold buttons wait under him —
 * « دروس » (the clouds close and part on the tower's hall of doors, one per chapter; a door leads to its
 * chapter through the clouds too) and « امتحانات » (the matière's exams for the year, each opening its
 * filmed correction in the student space's player). The back arrow goes back to the lab, then to the town.
 *
 * In the game app it sits inside the phone (absolute, the frame's insets);
 * on /map it covers the window.
 */
export function TowerInside({ b, yearId, framed, onBack }: { b: Building; yearId: string; framed: boolean; onBack: () => void }) {
  const key = b.subject ?? ""
  const t = towerInfo(key)
  const locked = b.level === 0
  // the cloud gate: the town stays visible until the clouds have closed, then the hall is behind them
  const [gate, setGate] = useState(true)
  const [shown, setShown] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const { interior } = towerInside(key)
  const lab = locked ? undefined : labOf(key)
  // the hall of doors is one tap away: its art is fetched while وائل says hello
  useEffect(() => {
    if (lab) preloadHall(key)
  }, [lab, key])
  const [view, setView] = useState<LabView>(lab ? "lobby" : "lessons")
  const [chapterId, setChapterId] = useState<string | null>(null)
  const [playingId, setPlayingId] = useState<string | null>(null)
  // « دروس », then a door: the sky closes over the room, the next one (the hall, the chapter's room) is behind it when it parts
  const [skyTo, setSkyTo] = useState<{ view: "chapters" } | { view: "chapter"; id: string } | { view: "journey" } | null>(null)
  const navigate = useNavigate()
  const allExams = useData((s) => s.exams)

  // the tower's matière in this year (subjects seed) → its chapters, in programme order
  const subjects = useData((s) => s.subjects)
  const allChapters = useData((s) => s.chapters)
  const lessons = useData((s) => s.lessons)
  const subjectIds = useMemo(
    () => new Set(subjects.filter((s) => s.yearId === yearId && subjectFillsTower(s.name, key, yearId)).map((s) => s.id)),
    [subjects, yearId, key],
  )
  const chapters = useMemo(
    () =>
      allChapters
        .filter((c) => c.yearIds.includes(yearId) && c.subjectIds.some((id) => subjectIds.has(id)) && (!c.tower || c.tower === key))
        .sort((a, z) => (a.order ?? 0) - (z.order ?? 0)),
    [allChapters, yearId, subjectIds, key],
  )
  // the matière's exams for the year (exams seed), each with its filmed correction
  const exams = useMemo(
    () => allExams.filter((e) => e.yearIds.includes(yearId) && e.subjectIds.some((id) => subjectIds.has(id))).sort((a, z) => (a.order ?? 0) - (z.order ?? 0)),
    [allExams, yearId, subjectIds],
  )
  // the chosen chapter and what it holds (lessons seed): its videos, and every PDF of its lessons
  const chapter = chapters.find((c) => c.id === chapterId) ?? null
  const chapterLessons = useMemo(
    () => (chapterId ? lessons.filter((l) => l.chapterId === chapterId).sort((a, z) => (a.order ?? 0) - (z.order ?? 0)) : []),
    [lessons, chapterId],
  )
  // the back arrow walks back one screen: a list → the room it opened from, the chapter → the chapters, the lab → the town
  const back = () => {
    if (!lab) return onBack()
    const up: Record<LabView, LabView | null> = { lobby: null, chapters: "lobby", chapter: "chapters", journey: "chapter", videos: "chapter", player: "videos", pdfs: "chapter", exams: "lobby", lessons: "lobby" }
    const to = up[view]
    if (!to) return onBack()
    setOpenId(null)
    setView(to)
  }
  const go = (v: LabView) => {
    sfx(v === "lobby" || v === "chapter" ? "close" : "open")
    setView(v)
  }
  const lessonCount = (chapterId: string) => lessons.filter((l) => l.chapterId === chapterId).length
  const open = chapters.find((c) => c.id === openId) ?? null
  // the maths tower has its hall wall: the chapters are doors IN it (one scene); the others keep the door cards
  const wall = !locked && chapters.length ? towerWall(key) : undefined
  // a door whose chapter has no emblem yet shows the subject's badge (وائل dressed for it)
  const badge = subjectBadge(key)

  const say = locked
    ? `برج ${t.ar} مازال قديم ومسكّر. رمّمو من بطاقتو («Restaurer») باش تدخل.`
    : open
      ? "هذا الباب فيه الدرس، التمارين والاختبار متاعو."
      : chapters.length
        ? `مرحبا بيك في برج ${t.ar}! كل باب فصل من البرنامج — اختار واحد.`
        : `مرحبا بيك في برج ${t.ar}! الفصول متاعو تتزاد قريباً.`

  return (
    <div
      dir="rtl"
      lang="ar"
      className={cn(framed ? "absolute" : "fixed", "inset-0 z-[65] overflow-hidden text-white", shown ? "bg-v2-deep" : "bg-transparent")}
      style={framed ? undefined : ({ "--gs-top": "env(safe-area-inset-top)", "--gs-bottom": "env(safe-area-inset-bottom)", "--gs-left": "0px", "--gs-right": "0px" } as React.CSSProperties)}
    >
      {shown && lab && view === "player" && playingId && (
        <GameVideoPlayer
          chapter={chapter}
          videos={chapterLessons.filter((l) => l.videoUrl)}
          playingId={playingId}
          onPlay={setPlayingId}
          onBack={back}
        />
      )}
      {shown && lab && view === "chapters" && (
        <DoorsHall towerKey={key} title={t.ar} lab={lab} chapters={chapters} focusId={chapterId} onBack={back} onChapter={(id) => setSkyTo({ view: "chapter", id })} />
      )}
      {shown && lab && view === "journey" && chapter && journeyFor(chapter.name) && (
        <Journey chapter={chapter} journey={journeyFor(chapter.name)!} lessons={chapterLessons} onExit={back} />
      )}
      {shown && lab && view !== "lessons" && view !== "player" && view !== "chapters" && view !== "journey" && (
        <LabRoom
          lab={(view === "chapter" || view === "videos" || view === "pdfs") && chapter ? chapterRoomOf(chapter.name) ?? lab : lab}
          title={t.ar}
          view={view}
          chapter={chapter}
          lessons={chapterLessons}
          exams={exams}
          onBack={back}
          onGo={go}
          onLessons={() => setSkyTo({ view: "chapters" })}
          onJourney={() => {
            // demo link: `&etape=18` arrives with the first 18 tasks done
            const n = Number(new URLSearchParams(window.location.search).get("etape"))
            const j = journeyFor(chapter?.name)
            if (n && j && chapter && !useJourney.getState().started[chapter.id]) useJourney.getState().seed(chapter.id, tasksOf(j).slice(0, n))
            setSkyTo({ view: "journey" })
          }}
          onVideo={(id) => {
            sfx("play")
            setPlayingId(id)
            setView("player")
          }}
          onExam={(id, subjectId) => {
            sfx("play")
            navigate(inV2(examVideoPath(id, subjectId)))
          }}
        />
      )}
      {shown && (!lab || view === "lessons") && (
        <>
      {/* the hall — for a tower with its wall, the wall of doors IS the room (it scrolls, the doors stand in it) */}
      {wall ? (
        <DoorWall
          wall={wall}
          towerKey={key}
          fallbackEmblem={badge}
          chapters={chapters}
          dim={!!open}
          onOpen={(id) => {
            sfx("open")
            setOpenId(id)
          }}
        />
      ) : interior && !locked ? (
        <img src={interior} alt="" className="absolute inset-0 h-full w-full select-none object-cover" draggable={false} />
      ) : (
        <div className="absolute inset-0 bg-v2-chapter">
          <img src={towerArt(key, locked)} alt="" className="absolute left-1/2 top-1/2 h-[170%] -translate-x-1/2 -translate-y-1/2 select-none opacity-30 blur-xl" draggable={false} />
        </div>
      )}
      {wall ? (
        // only a soft shade under the header, so it reads over the bright wall
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(rgb(20_14_50/.55),transparent)]" />
      ) : (
        <div className="absolute inset-0 bg-[linear-gradient(270deg,rgb(4_30_36/.62),rgb(4_30_36/.2)_70%)]" />
      )}

      <div className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto" style={{ paddingTop: "var(--gs-top)", paddingLeft: "var(--gs-left)", paddingRight: "var(--gs-right)", paddingBottom: "var(--gs-bottom)" }}>
        {/* header: back to the town · where you are */}
        {/* fixed corners in every language: back at the top LEFT; no chips (name, level, year) — the room says where you are */}
        <header dir="ltr" className="flex h-14 items-center px-3">
          <button type="button" onClick={back} data-uisfx="back" aria-label={lab ? "رجوع للمخبر" : "رجوع للمدينة"} className={cn(gBtn, "size-11 shrink-0 rounded-full p-0")}>
            <ChevronLeft className="size-6" />
          </button>
        </header>

        {/* وائل — his plinth, his line (the end side: left in RTL) */}
        <WaelDialogue say={say} className="absolute end-[calc(var(--gs-left)+2%)] top-[calc(var(--gs-top)+4rem)] z-10 w-[30%]" />
        <Wael3D
          pose={locked ? "hmm" : open ? "present" : "wave"}
          poses={["wave", "present", "hmm"]}
          // in front of the wall he stands on its floor, like the doors; elsewhere, on his plinth
          stand={!wall}
          className={cn(
            "pointer-events-none! absolute end-[calc(var(--gs-left)+8%)]",
            wall ? "bottom-[calc(var(--gs-bottom)+1%)] h-[58%]" : "bottom-[calc(var(--gs-bottom)+5%)] h-[54%]",
          )}
        />

        {/* the content: the start side */}
        <main
          className={cn(
            "absolute bottom-[calc(var(--gs-bottom)+10px)] start-[calc(var(--gs-right)+12px)] top-[calc(var(--gs-top)+3.5rem)] flex w-[60%] flex-col gap-2",
            wall && !open && "pointer-events-none! invisible",
          )}
        >
          {locked ? (
            <div className="m-auto flex w-full flex-col items-center gap-3 rounded-[22px] border-2 border-white/15 bg-[#0b2d3a]/85 p-4 text-center">
              <TowerCrop src={towerArt(key, true)} className="h-32 w-full" />
              <p className="flex items-center gap-1.5 text-[calc(10px*var(--ts))] font-black">
                <Lock className="size-5 text-v2-cta" /> البرج هذا مازال مسكّر
              </p>
              <p className="text-[calc(8px*var(--ts))] text-white/75">رمّمو من بطاقتو في المدينة («Restaurer») وارجع ادخل.</p>
              <button type="button" onClick={onBack} data-uisfx="back" className={cn(gCta, "h-11 px-5 text-[calc(9px*var(--ts))]")}>
                رجوع للمدينة
              </button>
            </div>
          ) : open ? (
            // behind a door: what the chapter holds
            <section className="flex min-h-0 flex-1 flex-col gap-2 rounded-[22px] border-2 border-v2-ink/15 bg-[#fbf3e4]/95 p-3 text-v2-ink motion-safe:animate-[game-pop_340ms_cubic-bezier(.34,1.56,.64,1)_both]">
              <div dir="ltr" className="flex items-center gap-2">
                <button type="button" onClick={() => setOpenId(null)} data-uisfx="back" aria-label="رجوع للأبواب" className={cn(gBtn, "size-10 shrink-0 rounded-full p-0")}>
                  <ChevronLeft className="size-5" />
                </button>
                {chapterIcon(open.name, key) && <img src={chapterIcon(open.name, key)} alt="" className="-my-2 size-12 shrink-0 select-none" draggable={false} />}
                <p dir="ltr" className="min-w-0 flex-1 text-end text-[calc(9px*var(--ts))] font-black leading-tight">
                  {open.name}
                </p>
              </div>
              <ul className="grid min-h-0 flex-1 grid-cols-3 gap-2">
                {[
                  { icon: PlayCircle, label: "فيديو الدرس", n: lessonCount(open.id) },
                  { icon: FileText, label: "تمارين", n: 0 },
                  { icon: Swords, label: "اختبار الباب", n: 0 },
                ].map(({ icon: Icon, label, n }) => (
                  <li key={label} className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-v2-ink/10 bg-white/70 p-2 text-center">
                    <Icon className="size-7 text-v2-brand" />
                    <span className="text-[calc(8px*var(--ts))] font-extrabold">{label}</span>
                    {n ? (
                      <span className="text-[calc(7px*var(--ts))] font-bold text-v2-ink-2">
                        <bdi dir="ltr">{n}</bdi> متوفّر
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-v2-ink/10 px-2 py-0.5 text-[calc(7px*var(--ts))] font-bold text-v2-ink-2">
                        <Clock3 className="size-3" /> قريباً
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <>
              <p className="flex items-center gap-1.5 text-[calc(9px*var(--ts))] font-black">
                <Sparkles className="size-4 text-v2-cta" /> أبواب البرج
                <span className="font-bold text-white/65">
                  · <bdi dir="ltr">{chapters.length}</bdi> فصول من البرنامج
                </span>
              </p>
              {chapters.length ? (
                // the hall's doors, side by side like around the round room — scroll sideways for the rest
                <ol className="flex min-h-0 flex-1 snap-x snap-mandatory items-center gap-3 overflow-x-auto overscroll-x-contain px-1 pb-2 pt-1 [mask-image:linear-gradient(to_right,transparent,black_14%)] [scrollbar-width:none]">
                  {chapters.map((c, i) => (
                    <li key={c.id} className="h-[88%] shrink-0">
                      <ChapterDoor
                        n={i + 1}
                        name={c.name}
                        towerKey={key}
                        index={i}
                        onOpen={() => {
                          sfx("open")
                          setOpenId(c.id)
                        }}
                      />
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="m-auto rounded-[22px] border-2 border-dashed border-white/25 bg-[#0b2d3a]/70 px-5 py-6 text-center text-[calc(8px*var(--ts))] text-white/75">
                  الفصول متاع البرج هذا تتزاد قريباً.
                </div>
              )}
            </>
          )}
        </main>
      </div>

        </>
      )}

      {/* the way in: clouds close over the town and part again inside the tower */}
      {gate && <CloudGate onCovered={() => setShown(true)} onDone={() => setGate(false)} />}
      {skyTo && (
        <CloudGate
          key={skyTo.view}
          onCovered={() => {
            if (skyTo.view === "chapter") setChapterId(skyTo.id)
            setView(skyTo.view)
          }}
          onDone={() => setSkyTo(null)}
        />
      )}
    </div>
  )
}

/**
 * The hall of doors, behind « دروس »: the tower's own wall with one door per chapter of the year, its name on
 * the door; the row scrolls sideways (first chapter on the right). وائل stands on the left, in front of it.
 */
function DoorsHall({
  towerKey,
  title,
  lab,
  chapters,
  focusId,
  onBack,
  onChapter,
}: {
  towerKey: string
  title: string
  lab: string
  chapters: Chapter[]
  focusId: string | null
  onBack: () => void
  onChapter: (id: string) => void
}) {
  const wall = towerWall(towerKey) ?? lab
  return (
    <div className="absolute inset-0">
      <DoorWall wall={wall} towerKey={towerKey} fallbackEmblem={subjectBadge(towerKey)} chapters={chapters} focusId={focusId} onOpen={onChapter} />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(rgb(20_14_50/.5),transparent)]" />
      {/* fixed corner: back at the top LEFT */}
      <button
        type="button"
        onClick={onBack}
        data-uisfx="back"
        aria-label="رجوع"
        className={cn(gBtn, "absolute left-[calc(var(--gs-left)+12px)] top-[calc(var(--gs-top)+6px)] z-20 size-11 rounded-full p-0")}
      >
        <ChevronLeft className="size-6" />
      </button>
      {/* وائل never catches a tap or a swipe: the doors pass behind him */}
      <div className="pointer-events-none absolute inset-0">
        <WaelDialogue
          say={chapters.length ? "كل باب فصل. اختار واحد وادخل!" : `الفصول متاع ${title} تتزاد قريباً.`}
          // just above his head, whatever the screen's height (he is 60 % tall): the tail touches him
          className="absolute bottom-[calc(var(--gs-bottom)+60%+8px)] left-[calc(var(--gs-left)+4.5rem)] z-10 w-[17%]"
        />
        <Wael3D pose="present" poses={["present"]} stand={false} className="pointer-events-none! absolute bottom-[calc(var(--gs-bottom)+1%)] left-[calc(var(--gs-left)+5%)] h-[60%]" />
      </div>
    </div>
  )
}

/** Gold game button, flat (the game apps have no lip): white label with a thick navy outline. */
const goldBtn =
  "h-12 min-w-40 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] px-6 text-[calc(10px*var(--ts))] font-black text-white shadow-[inset_0_3px_0_rgb(255_255_255/.6)] transition-transform [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill] active:scale-95 inline-flex items-center justify-center gap-2"
/** The special one: lime (the skin's « one lime moment »), same shape. */
const limeBtn =
  "h-12 min-w-40 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#b8ff9e,#8aff6b_60%)] px-6 text-[calc(10px*var(--ts))] font-black text-[#172e5b] shadow-[inset_0_3px_0_rgb(255_255_255/.6)] transition-transform active:scale-95 inline-flex items-center justify-center gap-2"

type LabView = "lobby" | "chapters" | "chapter" | "journey" | "videos" | "player" | "pdfs" | "exams" | "lessons"

/** The peek render (560 × 429): the straight cut under his shirt sits at 90.6 % of its height — the card's top edge. */
const PEEK = { w: 118, ratio: 429 / 560, edge: 0.9056 }

/**
 * A list over the room, like the account pop-up: a white card in the middle, وائل peeking over its top edge,
 * the room dimmed behind. It rises in (fade + slide + a soft pop); ✕ at its top RIGHT, as everywhere.
 */
function PeekModal({ title, icon, onClose, children }: { title: string; icon: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center" style={{ paddingTop: "calc(var(--gs-top) + 40px)", paddingBottom: "calc(var(--gs-bottom) + 10px)" }}>
      <button type="button" aria-label="سكّر" data-uisfx="close" onClick={onClose} className="absolute inset-0 cursor-default bg-[#041e24]/45 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200" />
      <div
        className="relative flex max-h-full w-[min(600px,78%)] flex-col motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-6 motion-safe:zoom-in-95 motion-safe:duration-300"
        style={{ paddingTop: PEEK.w * PEEK.ratio * PEEK.edge }}
      >
        {/* وائل peeking over the card's top edge (the straight cut of the render on its border) */}
        <img
          src={waelPeek}
          alt=""
          aria-hidden
          draggable={false}
          className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 select-none"
          style={{ width: PEEK.w }}
        />
        <section dir="rtl" className="relative flex min-h-0 flex-col rounded-[22px] border-2 border-[#172e5b] bg-white p-3 pt-4 text-[#172e5b]">
          <header dir="ltr" className="mb-2 flex items-center gap-2">
            <p dir="rtl" className="flex min-w-0 flex-1 items-center justify-end gap-2 text-[calc(10.5px*var(--ts))] font-black">
              <span className="truncate">{title}</span>
              <img src={icon} alt="" aria-hidden className="-my-2 size-9 shrink-0 select-none object-contain" draggable={false} />
            </p>
            {/* fixed corners: the ✕ at the top RIGHT */}
            <button type="button" onClick={onClose} data-uisfx="close" aria-label="سكّر" className="order-last grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-[#fbf3e4] transition-transform active:scale-95">
              <X className="size-5" strokeWidth={3} />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pe-0.5 [scrollbar-width:none]">{children}</div>
        </section>
      </div>
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <div className="rounded-[14px] border-2 border-dashed border-[#172e5b]/25 px-5 py-6 text-center text-[calc(8.4px*var(--ts))] font-bold text-[#586989]">{text}</div>
}

/**
 * A tower's lab — the room it opens on (its own Scenario room, `lab_<key>.webp`). وائل stands in the middle of
 * the floor with his line, two or three gold buttons under him; the lists open over the room in a card with
 * وائل peeking over it:
 *
 *   lobby    « دروس » · « امتحانات »
 *            (« دروس » leaves for the hall of doors, `DoorsHall` — tap a door →)
 *   chapter  the same room, his line names the chapter: « فيديوهات » · « PDF » · « نبدا من الصفر » (lime:
 *            the chapter's journey, `journey/Journey.tsx`)
 *   videos   the chapter's lessons with a video, each opening the game's own player (`GameVideoPlayer`: the
 *            video on the left, the chapter's other videos on the right)
 *   pdfs     every PDF of the chapter's lessons
 *   exams    the year's exams of the matière, each opening its filmed correction
 */
function LabRoom({
  lab,
  title,
  view,
  chapter,
  lessons,
  exams,
  onBack,
  onGo,
  onLessons,
  onJourney,
  onVideo,
  onExam,
}: {
  lab: string
  title: string
  view: Exclude<LabView, "lessons" | "player" | "chapters" | "journey">
  chapter: Chapter | null
  lessons: Lesson[]
  exams: { id: string; title: string; pdfs: { name: string }[]; subjectIds: string[] }[]
  onBack: () => void
  onGo: (v: LabView) => void
  /** « دروس »: through the clouds to the hall of doors */
  onLessons: () => void
  /** « نبدا من الصفر »: through the clouds to the chapter's journey */
  onJourney: () => void
  onVideo: (id: string) => void
  onExam: (id: string, subjectId: string) => void
}) {
  const inChapter = view === "chapter" || view === "videos" || view === "pdfs"
  const modal = view === "videos" || view === "pdfs" || view === "exams"
  // « نبدا من الصفر »: the chapter's journey, if it is written; else وائل says so (never an empty road)
  const journey = journeyFor(chapter?.name)
  const progress = useJourney((s) => (chapter ? s.done[chapter.id] : undefined))
  const begun = useJourney((s) => !!chapter && !!s.started[chapter.id])
  const [notYet, setNotYet] = useState(false)
  const say = inChapter && chapter ? notYet ? "الرحلة متاع الشابتر هذا مازلت نحضّر فيها. توّا ابدا بالفيديوهات!" : "تحب تتفرّج في الفيديوهات، تقرا الـPDF ولا نبداو من الصفر؟" : `مرحبا بيك في مخبر ${title}! تحب تقرا الدروس ولا تخدم امتحانات؟`
  const videos = lessons.filter((l) => l.videoUrl)
  const pdfs = lessons.flatMap((l) => l.pdfs.map((f, i) => ({ key: `${l.id}-${i}`, name: f.name, lesson: l.title })))
  return (
    <div className="absolute inset-0">
      {/* anchored to its BOTTOM: on a wide phone the crop eats the ceiling, never the floor — so the floor's lit
          centre stays above the buttons, where وائل stands, on every screen shape */}
      <img src={lab} alt={`مخبر ${title}`} className="absolute inset-0 h-full w-full select-none object-cover object-bottom" draggable={false} />
      {/* a soft shade under the header so it reads over the bright room */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(rgb(20_14_50/.5),transparent)]" />

      <div
        className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto"
        style={{ paddingTop: "var(--gs-top)", paddingLeft: "var(--gs-left)", paddingRight: "var(--gs-right)", paddingBottom: "var(--gs-bottom)" } as CSSProperties}
      >
        {/* fixed corners in every language: back at the top LEFT; no chips */}
        <header dir="ltr" className="relative z-40 flex h-14 items-center px-3">
          <button type="button" onClick={onBack} data-uisfx="back" aria-label={view === "lobby" ? "رجوع للمدينة" : "رجوع"} className={cn(gBtn, "size-11 shrink-0 rounded-full p-0")}>
            <ChevronLeft className="size-6" />
          </button>
        </header>

        {/* وائل on the room's lit floor, facing the camera; his line on his LEFT; the buttons under him — hidden while
            a list is open (he peeks over it then) */}
        {!modal && (
          <div key={inChapter ? `ch-${chapter?.id}` : "lobby"} className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
            <Wael3D
              pose="wave"
              poses={["wave"]}
              stand={false}
              className="pointer-events-none! absolute bottom-[calc(var(--gs-bottom)+76px)] left-1/2 h-[66%] -translate-x-1/2"
            />
            <WaelDialogue
              say={say}
              heading={inChapter ? chapter?.name : undefined}
              tail="right"
              large
              className="absolute right-[calc(50%+80px)] top-[calc(var(--gs-top)+7rem)] z-10 w-[24%]"
            />
            <div className="absolute inset-x-0 bottom-[calc(var(--gs-bottom)+10px)] flex justify-center gap-3">
              {inChapter ? (
                <>
                  <button type="button" onClick={() => onGo("videos")} className={goldBtn}>
                    <img src={videosIcon} alt="" aria-hidden className="-my-2 size-9 select-none object-contain" draggable={false} />
                    فيديوهات
                  </button>
                  <button type="button" onClick={() => onGo("pdfs")} className={goldBtn}>
                    <img src={pdfIcon} alt="" aria-hidden className="-my-2 size-9 select-none object-contain" draggable={false} />
                    PDF
                  </button>
                  {/* the special way in — the chapter's journey, from zero (or from where you stopped) */}
                  <button type="button" data-uisfx={journey ? "start" : "blocked"} onClick={() => (journey ? onJourney() : setNotYet(true))} className={limeBtn}>
                    <img src={startIcon} alt="" aria-hidden className="-my-2 size-9 select-none object-contain" draggable={false} />
                    {journey && begun ? (
                      <>
                        {Object.keys(progress ?? {}).length === tasksOf(journey).length ? "شوف الرحلة" : "كمّل الرحلة"} <bdi dir="ltr">{Object.keys(progress ?? {}).length}/{tasksOf(journey).length}</bdi>
                      </>
                    ) : (
                      "نبدا من الصفر"
                    )}
                  </button>
                </>
              ) : (
                <>
                  <button type="button" onClick={onLessons} className={goldBtn}>
                    <img src={studyIcon} alt="" aria-hidden className="-my-2 size-9 select-none object-contain" draggable={false} />
                    دروس
                  </button>
                  <button type="button" onClick={() => onGo("exams")} className={goldBtn}>
                    <img src={examIcon} alt="" aria-hidden className="-my-2 size-9 select-none object-contain" draggable={false} />
                    امتحانات
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {view === "videos" && (
          <PeekModal title={chapter ? `فيديوهات · ${chapter.name}` : "فيديوهات"} icon={videosIcon} onClose={() => onGo("chapter")}>
            {videos.length ? (
              <ol className="flex flex-col gap-1.5">
                {videos.map((l, i) => (
                  <li key={l.id} className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both" style={{ animationDelay: `${120 + i * 40}ms` }}>
                    <button
                      type="button"
                      onClick={() => onVideo(l.id)}
                      className="flex w-full items-center gap-3 rounded-[14px] border-2 border-[#172e5b]/15 bg-[#fbf3e4] p-2 text-start transition-[transform,border-color] hover:border-[#0491a5] active:scale-[.98]"
                    >
                      <span className="relative grid h-11 w-16 shrink-0 place-items-center rounded-[10px] bg-[#0b2d3a]">
                        <PlayCircle className="size-6 text-[#8aff6b]" strokeWidth={2.4} aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span dir="auto" className="block truncate text-[calc(9px*var(--ts))] font-black">
                          {l.title}
                        </span>
                        <span className="text-[calc(7.4px*var(--ts))] font-bold text-[#586989]">{l.kind === "exercice" ? "تمرين مصلّح" : "درس"}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <Empty text="الفيديوهات متاع الفصل هذا تتزاد قريباً." />
            )}
          </PeekModal>
        )}

        {view === "pdfs" && (
          <PeekModal title={chapter ? `PDF · ${chapter.name}` : "PDF"} icon={pdfIcon} onClose={() => onGo("chapter")}>
            {pdfs.length ? (
              <ul className="flex flex-col gap-1.5">
                {pdfs.map((f, i) => (
                  <li
                    key={f.key}
                    className="flex items-center gap-3 rounded-[14px] border-2 border-[#172e5b]/15 bg-[#fbf3e4] p-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both"
                    style={{ animationDelay: `${120 + i * 40}ms` }}
                  >
                    <img src={pdfIcon} alt="" aria-hidden className="size-10 shrink-0 select-none object-contain" draggable={false} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[calc(9px*var(--ts))] font-black">{f.name}</span>
                      <span dir="auto" className="block truncate text-[calc(7.4px*var(--ts))] font-bold text-[#586989]">
                        {f.lesson}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty text="الـPDF متاع الفصل هذا تتزاد قريباً." />
            )}
          </PeekModal>
        )}

        {view === "exams" && (
          <PeekModal title={`امتحانات ${title}`} icon={examIcon} onClose={() => onGo("lobby")}>
            {exams.length ? (
              <ul className="flex flex-col gap-1.5">
                {exams.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 rounded-[14px] border-2 border-[#172e5b]/15 bg-[#fbf3e4] p-2">
                    <img src={examIcon} alt="" aria-hidden className="size-10 shrink-0 select-none object-contain" draggable={false} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[calc(9px*var(--ts))] font-black">{e.title}</p>
                      <p className="mt-0.5 flex flex-wrap gap-1">
                        {e.pdfs.map((f) => (
                          <span key={f.name} className="inline-flex items-center gap-1 rounded-full bg-[#172e5b]/8 px-2 py-0.5 text-[calc(7px*var(--ts))] font-bold text-[#586989]">
                            <FileText className="size-3" /> {f.name}
                          </span>
                        ))}
                      </p>
                    </div>
                    <button type="button" onClick={() => onExam(e.id, e.subjectIds[0])} className={cn(goldBtn, "h-10 min-w-0 px-4 text-[calc(8.4px*var(--ts))]")}>
                      <PlayCircle className="size-5 text-[#172e5b]" strokeWidth={2.6} aria-hidden /> شوف الإصلاح
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty text="الامتحانات متاع المادّة هذي تتزاد قريباً." />
            )}
          </PeekModal>
        )}
      </div>
    </div>
  )
}
