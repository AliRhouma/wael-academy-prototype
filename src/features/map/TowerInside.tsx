import { useMemo, useState } from "react"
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

  // the tower's matière in this year (subjects seed) → its chapters, in programme order
  const subjects = useData((s) => s.subjects)
  const allChapters = useData((s) => s.chapters)
  const lessons = useData((s) => s.lessons)
  const chapters = useMemo(() => {
    const ids = new Set(subjects.filter((s) => s.yearId === yearId && towerOf(matiereKey(s.name)) === key).map((s) => s.id))
    return allChapters.filter((c) => c.yearIds.includes(yearId) && c.subjectIds.some((id) => ids.has(id))).sort((a, z) => (a.order ?? 0) - (z.order ?? 0))
  }, [subjects, allChapters, yearId, key])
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
      {shown && (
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
          <button type="button" onClick={onBack} data-uisfx="back" aria-label="رجوع للمدينة" className={cn(gBtn, "size-11 shrink-0 rounded-full p-0")}>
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
