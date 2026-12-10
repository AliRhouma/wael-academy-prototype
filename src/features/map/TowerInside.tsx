import { useMemo, useState, type CSSProperties } from "react"
import { useNavigate } from "react-router-dom"
import { ChevronRight, Clock3, DoorOpen, FileText, Lock, PlayCircle, Sparkles, Swords } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useData } from "@/stores/useData"
import { matiereKey } from "@/data/matiere"
import { gBtn, gCta } from "@/features/game/shared/ui"
import { Wael3D } from "@/features/game/shared/Wael3D"
import { CloudGate } from "./CloudGate"
import { TowerCrop, subjectBadge, towerArt, towerInside } from "@/features/mobilegame/onboarding/art3d"
import { towerOf } from "@/features/mobilegame/onboarding/flow"
import { towerInfo, type Building } from "./townLayout"
import { ChapterDoor, DoorWall, WaelDialogue, chapterIcon, towerWall } from "./towerDoors"
import yearsSeed from "@/data/seed/years.json"
import { examVideoPath } from "@/features/student/player/links"
import { inV2 } from "@/features/student-v2/lib"
import studyIcon from "@/assets/hud/study.webp"
import examIcon from "@/assets/hud/exam.webp"

/** A tower's « lab »: a Scenario room it opens on (its world — the physics tower's circuit), `lab_<key>.webp`. */
const LABS = import.meta.glob("/src/assets/towers-inside/lab_*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>
const labOf = (key: string) => LABS[`/src/assets/towers-inside/lab_${key}.webp`]

const YEAR_NAME = new Map((yearsSeed as { id: string; name: string }[]).map((y) => [y.id, y.name]))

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
 * « دروس » (the chapter doors above) and « امتحانات » (the matière's exams for the year, each opening its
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
  const [view, setView] = useState<"lobby" | "lessons" | "exams">(lab ? "lobby" : "lessons")
  const navigate = useNavigate()
  const allExams = useData((s) => s.exams)

  // the tower's matière in this year (subjects seed) → its chapters, in programme order
  const subjects = useData((s) => s.subjects)
  const allChapters = useData((s) => s.chapters)
  const lessons = useData((s) => s.lessons)
  const subjectIds = useMemo(
    () => new Set(subjects.filter((s) => s.yearId === yearId && towerOf(matiereKey(s.name)) === key).map((s) => s.id)),
    [subjects, yearId, key],
  )
  const chapters = useMemo(
    () =>
      allChapters.filter((c) => c.yearIds.includes(yearId) && c.subjectIds.some((id) => subjectIds.has(id))).sort((a, z) => (a.order ?? 0) - (z.order ?? 0)),
    [allChapters, yearId, subjectIds],
  )
  // the matière's exams for the year (exams seed), each with its filmed correction
  const exams = useMemo(
    () => allExams.filter((e) => e.yearIds.includes(yearId) && e.subjectIds.some((id) => subjectIds.has(id))).sort((a, z) => (a.order ?? 0) - (z.order ?? 0)),
    [allExams, yearId, subjectIds],
  )
  // the back arrow: from the doors or the exams back to the lab, from the lab to the town
  const back = () => {
    if (lab && view !== "lobby") {
      setOpenId(null)
      setView("lobby")
    } else onBack()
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
      {shown && lab && view !== "lessons" && (
        <LabRoom
          lab={lab}
          title={t.ar}
          level={b.level}
          coef={b.coef}
          yearId={yearId}
          view={view}
          exams={exams}
          onBack={back}
          onLessons={() => {
            sfx("open")
            setView("lessons")
          }}
          onExams={() => {
            sfx("open")
            setView("exams")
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
        <header className="flex h-14 items-center gap-2 px-3">
          <button type="button" onClick={back} data-uisfx="back" aria-label={lab ? "رجوع للمخبر" : "رجوع للمدينة"} className={cn(gBtn, "size-11 shrink-0 rounded-full p-0")}>
            <ChevronRight className="size-6" />
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#5bcd3f] bg-v2-cta px-3 py-1 text-[calc(9px*var(--ts))] font-black text-v2-on-cta">
            {locked ? <Lock className="size-4" /> : <DoorOpen className="size-4" />} برج {t.ar}
          </span>
          <span className="rounded-full bg-[#0b2d3a]/80 px-2.5 py-1 text-[calc(7.5px*var(--ts))] font-bold">
            {locked ? "قديم" : <>المستوى <bdi dir="ltr">{b.level}</bdi></>} · معامل <bdi dir="ltr">{b.coef}</bdi>
          </span>
          <span className="truncate text-[calc(7.5px*var(--ts))] font-bold text-white/70">{YEAR_NAME.get(yearId)}</span>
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
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setOpenId(null)} data-uisfx="back" aria-label="رجوع للأبواب" className={cn(gBtn, "size-10 shrink-0 rounded-full p-0")}>
                  <ChevronRight className="size-5" />
                </button>
                {chapterIcon(open.name) && <img src={chapterIcon(open.name)} alt="" className="-my-2 size-12 shrink-0 select-none" draggable={false} />}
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
    </div>
  )
}

/** Gold game button, flat (the game apps have no lip): white label with a thick navy outline. */
const goldBtn =
  "h-12 min-w-40 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] px-6 text-[calc(10px*var(--ts))] font-black text-white shadow-[inset_0_3px_0_rgb(255_255_255/.6)] transition-transform [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill] active:scale-95 inline-flex items-center justify-center gap-2"

/**
 * A tower's lab — the room it opens on. The Scenario art fills the screen; وائل stands on its open floor with
 * his line; « دروس » and « امتحانات » wait under him. In « امتحانات » a cream sheet lists the year's exams.
 */
function LabRoom({
  lab,
  title,
  level,
  coef,
  yearId,
  view,
  exams,
  onBack,
  onLessons,
  onExams,
  onExam,
}: {
  lab: string
  title: string
  level: number
  coef?: number
  yearId: string
  view: "lobby" | "exams"
  exams: { id: string; title: string; pdfs: { name: string }[]; subjectIds: string[] }[]
  onBack: () => void
  onLessons: () => void
  onExams: () => void
  onExam: (id: string, subjectId: string) => void
}) {
  const say = view === "exams"
    ? exams.length
      ? "اختار امتحان وشوف الإصلاح متاعو بالفيديو."
      : "الامتحانات متاع المادّة هذي تتزاد قريباً."
    : `مرحبا بيك في مخبر ${title}! تحب تقرا الدروس ولا تخدم امتحانات؟`
  return (
    <div className="absolute inset-0">
      <img src={lab} alt={`مخبر ${title}: دارة كهربائية، فولتمتر وأمبيرمتر`} className="absolute inset-0 h-full w-full select-none object-cover" draggable={false} />
      {/* a soft shade under the header so it reads over the bright room */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(rgb(20_14_50/.5),transparent)]" />
      {view === "exams" && <div className="absolute inset-0 bg-[#041e24]/45" />}

      <div
        className="pointer-events-none absolute inset-0 [&>*]:pointer-events-auto"
        style={{ paddingTop: "var(--gs-top)", paddingLeft: "var(--gs-left)", paddingRight: "var(--gs-right)", paddingBottom: "var(--gs-bottom)" } as CSSProperties}
      >
        <header className="flex h-14 items-center gap-2 px-3">
          <button type="button" onClick={onBack} data-uisfx="back" aria-label={view === "lobby" ? "رجوع للمدينة" : "رجوع للمخبر"} className={cn(gBtn, "size-11 shrink-0 rounded-full p-0")}>
            <ChevronRight className="size-6" />
          </button>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#5bcd3f] bg-v2-cta px-3 py-1 text-[calc(9px*var(--ts))] font-black text-v2-on-cta">
            <DoorOpen className="size-4" /> برج {title}
          </span>
          <span className="rounded-full bg-[#0b2d3a]/80 px-2.5 py-1 text-[calc(7.5px*var(--ts))] font-bold">
            المستوى <bdi dir="ltr">{level}</bdi> · معامل <bdi dir="ltr">{coef}</bdi>
          </span>
          <span className="truncate text-[calc(7.5px*var(--ts))] font-bold text-white/80">{YEAR_NAME.get(yearId)}</span>
        </header>

        {view === "lobby" ? (
          <>
            {/* وائل on the lab's open floor, his line beside him */}
            {/* in the middle of the floor, the buttons right under him; his line beside his head */}
            <Wael3D
              pose="present"
              poses={["wave", "present"]}
              stand={false}
              className="pointer-events-none! absolute bottom-[calc(var(--gs-bottom)+58px)] left-1/2 h-[64%] -translate-x-1/2"
            />
            <WaelDialogue say={say} className="absolute end-[calc(50%+70px)] top-[calc(var(--gs-top)+4.6rem)] z-10 w-[27%]" />
            {/* the two ways, under him */}
            <div className="absolute inset-x-0 bottom-[calc(var(--gs-bottom)+10px)] flex justify-center gap-3">
              <button type="button" onClick={onLessons} className={goldBtn}>
                <img src={studyIcon} alt="" aria-hidden className="-my-2 size-9 select-none object-contain" draggable={false} />
                دروس
              </button>
              <button type="button" onClick={onExams} className={goldBtn}>
                <img src={examIcon} alt="" aria-hidden className="-my-2 size-9 select-none object-contain" draggable={false} />
                امتحانات
              </button>
            </div>
          </>
        ) : (
          // the exams: a cream sheet in the middle of the lab
          <section className="absolute inset-x-[12%] bottom-[calc(var(--gs-bottom)+10px)] top-[calc(var(--gs-top)+3.8rem)] flex flex-col gap-2 rounded-[18px] border-2 border-[#172e5b] bg-[#fbf3e4] p-3 text-[#172e5b] motion-safe:animate-[game-pop_300ms_cubic-bezier(.34,1.56,.64,1)_both]">
            <p className="flex items-center gap-2 text-[calc(10px*var(--ts))] font-black">
              <img src={examIcon} alt="" aria-hidden className="-my-1 size-8 select-none object-contain" draggable={false} /> امتحانات {title}
              <span className="font-bold text-[#586989]">
                · <bdi dir="ltr">{exams.length}</bdi>
              </span>
            </p>
            {exams.length ? (
              <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain [scrollbar-width:none]">
                {exams.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 rounded-[14px] border-2 border-[#172e5b]/15 bg-white p-2.5">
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
              <div className="m-auto rounded-[14px] border-2 border-dashed border-[#172e5b]/25 px-5 py-6 text-center text-[calc(8.4px*var(--ts))] font-bold text-[#586989]">
                الامتحانات متاع المادّة هذي تتزاد قريباً.
              </div>
            )}
            <p className="sr-only" aria-live="polite">{say}</p>
          </section>
        )}
      </div>
    </div>
  )
}
