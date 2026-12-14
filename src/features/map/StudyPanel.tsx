import { useMemo, useState, type ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useData } from "@/stores/useData"
import { matiereKey } from "@/data/matiere"
import { v2VideoPath } from "@/features/student-v2/lib"
import { TowerCrop, towerArt } from "@/features/mobilegame/onboarding/art3d"
import { towerOf } from "@/features/mobilegame/onboarding/flow"
import studyIcon from "@/assets/hud/study.webp"
import recordingsIcon from "@/assets/hud/recordings.webp"
import { towerInfo, type Building } from "./townLayout"

/**
 * « نحب نقرا » — the study panel, laid out like a city-builder's battle panel: it slides in from the left
 * over the town up to just before the resource bars (the town stays in view on the right, a tap there closes it), tabs along its top, a row of
 * tall cards with art, a title and one gold button each.
 *
 *  - « ماتيارات »: one card per subject tower of the student's town — the tower's art, its name and level,
 *    « ادخل » walks into it (the same door as the tower's own « Entrer »);
 *  - « آخر التسجيلات »: the newest replays of the student's year (séances with a recording), the matière's
 *    tower as art, « شوف » opens the replay in the student space's player.
 *
 * Flat like the rest of the game HUD (wael-gamified: the game apps have no bottom lip). Light-theme literals
 * on painted art: navy #172e5b, cream #fbf3e4, deep teal #0b2d3a, gold #ffe27a → #f5b301.
 */
type Tab = "subjects" | "recordings"

export function StudyPanel({ towers, yearId, onEnter, onClose }: { towers: Building[]; yearId: string; onEnter: (id: string) => void; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("subjects")
  const navigate = useNavigate()
  const sessions = useData((s) => s.sessions)
  const subjects = useData((s) => s.subjects)

  // the newest replays of the student's year, with the tower of their matière as art
  const replays = useMemo(() => {
    const nameOf = new Map(subjects.map((s) => [s.id, s.name]))
    return sessions
      .filter((s) => s.recordingUrl && s.yearIds.includes(yearId))
      .sort((a, z) => (z.date + z.startTime).localeCompare(a.date + a.startTime))
      .slice(0, 8)
      .map((s) => {
        const name = nameOf.get(s.subjectIds[0]) ?? ""
        const tower = towerOf(matiereKey(name))
        // the matière as the student reads it (« رياضيات »), not the seed's « Bac Sciences - Maths »
        return { s, matiere: tower ? towerInfo(tower).ar : name, tower }
      })
  }, [sessions, subjects, yearId])

  const pick = (t: Tab) => {
    if (t === tab) return
    sfx("toggle-on")
    setTab(t)
  }

  return (
    <div className="absolute inset-0 z-50" dir="ltr">
      {/* the town stays in view; a tap on it closes the panel */}
      <button
        type="button"
        aria-label="سكّر"
        data-uisfx="close"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#041e24]/25 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200"
        // #041e24 — the deep teal darkened, a light veil over the town
      />

      <section
        dir="rtl"
        lang="ar"
        aria-label="نحب نقرا"
        className="absolute inset-y-0 left-0 flex min-w-[420px] flex-col bg-[#0b2d3a] pb-[calc(var(--gs-bottom)+8px)] pt-[calc(var(--gs-top)+6px)] shadow-[8px_0_24px_rgb(0_0_0/.3)] motion-safe:animate-in motion-safe:slide-in-from-left-8 motion-safe:fade-in-0 motion-safe:duration-200"
        // the navy frame shows all round the cream sheet (10 px on the town side too), and the panel stops a
        // few px before the resource bars (176 px bar + its 16 px icon overhang + 10 px margin + 4 px gap)
        style={{ paddingLeft: "calc(var(--gs-left) + 10px)", paddingRight: 10, width: "calc(100% - var(--gs-right) - 206px)" }}
      >
        {/* the tabs, along the top; the one in force joins the cream sheet under it */}
        {/* fixed corners in every language: the tabs from the LEFT edge (the first tab's edge is the sheet's, one
            piece), the ✕ at the top RIGHT */}
        <div dir="ltr" className="flex items-end gap-1.5" role="tablist">
          <TabButton on={tab === "subjects"} icon={studyIcon} label="ماتيارات" onClick={() => pick("subjects")} />
          <TabButton on={tab === "recordings"} icon={recordingsIcon} label="آخر التسجيلات" onClick={() => pick("recordings")} />
          <button
            type="button"
            onClick={onClose}
            data-uisfx="close"
            aria-label="سكّر"
            className="ml-auto mb-1.5 grid size-9 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-[#fbf3e4] text-[#172e5b] transition-transform active:scale-95"
          >
            <X className="size-5" strokeWidth={3} />
          </button>
        </div>

        <div className="min-h-0 flex-1 rounded-[16px] rounded-tl-none border-2 border-[#172e5b] bg-[#fbf3e4] p-2.5">
          <div role="tabpanel" className="flex h-full gap-2.5 overflow-x-auto overscroll-contain pb-1 [scrollbar-width:none]">
            {tab === "subjects" &&
              (towers.length ? (
                towers.map((b) => (
                  <Card
                    key={b.id}
                    art={<TowerCrop src={towerArt(b.subject ?? null, b.level === 0)} className="h-full w-full" />}
                    title={b.name.ar}
                    sub={b.level === 0 ? "برج قديم · رمّمو" : `المستوى ${b.level}`}
                    cta="ادخل"
                    onClick={() => {
                      sfx("forward")
                      onEnter(b.id)
                    }}
                  />
                ))
              ) : (
                <Empty text="مازال ما فمّاش أبراج في مدينتك." />
              ))}
            {tab === "recordings" &&
              (replays.length ? (
                replays.map(({ s, matiere, tower }) => (
                  <Card
                    key={s.id}
                    art={
                      tower ? (
                        <TowerCrop src={towerArt(tower)} className="h-full w-full" />
                      ) : (
                        <img src={recordingsIcon} alt="" aria-hidden className="mx-auto h-full w-auto object-contain" />
                      )
                    }
                    badge={recordingsIcon}
                    title={s.title}
                    sub={
                      <>
                        {matiere} · <bdi dir="ltr">{s.date.slice(8, 10)}/{s.date.slice(5, 7)}</bdi>
                      </>
                    }
                    cta="شوف"
                    onClick={() => {
                      sfx("play")
                      navigate(v2VideoPath(s.id, { subjectId: s.subjectIds[0] }))
                    }}
                  />
                ))
              ) : (
                <Empty text="مازال ما فمّاش تسجيلات لعامك." />
              ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export function TabButton({ on, icon, label, onClick }: { on: boolean; icon: string | ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onClick}
      className={cn(
        "relative -mb-0.5 flex h-11 items-center gap-1.5 rounded-t-[12px] border-2 border-b-0 border-[#172e5b] pe-4 ps-2 text-[calc(9px*var(--ts))] font-black transition-colors",
        on ? "z-10 h-12 bg-[#fbf3e4] text-[#172e5b]" : "bg-[#1d4a57] text-white/85 hover:bg-[#245866]",
        // #1d4a57 / #245866 — the panel's deep teal lifted a step for an idle tab (no new hue)
      )}
    >
      {typeof icon === "string" ? <img src={icon} alt="" aria-hidden draggable={false} className="size-8 select-none object-contain" /> : icon}
      {label}
    </button>
  )
}

/**
 * A tall card of the row: the art filling its top on a soft sky, the title, a line under it, one gold button.
 * Sized so 3.4 cards show at once — the cut fourth one says the row scrolls.
 */
function Card({ art, badge, title, sub, cta, onClick }: { art: ReactNode; badge?: string; title: string; sub: ReactNode; cta: string; onClick: () => void }) {
  return (
    <article className="relative flex w-[calc((100%-30px)/3.4)] min-w-[120px] shrink-0 flex-col overflow-hidden rounded-[14px] border-2 border-[#172e5b] bg-white">
      <div className="relative min-h-0 flex-1 bg-[linear-gradient(#cfeef5,#f3fbf0)] px-2 pt-2">
        {/* a soft sky behind the tower (#cfeef5 → #f3fbf0: the town's sky and grass, light) */}
        {art}
        {badge && <img src={badge} alt="" aria-hidden className="absolute end-1.5 top-1.5 size-7 select-none object-contain" />}
      </div>
      <div className="flex flex-col items-center gap-1 border-t-2 border-[#172e5b]/10 p-2 text-center">
        <h3 className="line-clamp-2 text-[calc(8.4px*var(--ts))] font-black leading-tight text-[#172e5b]">{title}</h3>
        <p className="text-[calc(7px*var(--ts))] font-bold text-[#586989]">{sub}</p>
        <button
          type="button"
          onClick={onClick}
          className="mt-0.5 h-11 w-full rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] text-[calc(9px*var(--ts))] font-black text-white shadow-[inset_0_3px_0_rgb(255_255_255/.6)] transition-transform [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill] active:scale-95"
        >
          {cta}
        </button>
      </div>
    </article>
  )
}

function Empty({ text }: { text: string }) {
  return (
    <div className="grid w-full place-items-center p-6 text-center text-[calc(9px*var(--ts))] font-bold text-[#586989]">
      <p>{text}</p>
    </div>
  )
}
