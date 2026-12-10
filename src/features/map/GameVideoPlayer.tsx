import { useEffect, useRef } from "react"
import { ChevronLeft, PlayCircle, SkipForward } from "lucide-react"
import { cn } from "@/lib/utils"
import { gBtn } from "@/features/game/shared/ui"
import { videoSrc, youtubeId } from "@/data/media"
import type { Chapter, Lesson } from "@/data/types"
import videosIcon from "@/assets/hud/recordings.webp"

/**
 * The game's own video player — a tap on a video of a chapter stays inside the tower: the video on the LEFT
 * (16:9, YouTube embed of the lesson's link — the demo clip when the seed still holds a placeholder), its title
 * and « التالي » under it, and on the RIGHT the chapter's other videos, a scrollable playlist (the one playing
 * marked). Back at the top LEFT returns to the chapter's list, as everywhere in the game.
 *
 * The layout is physical (dir="ltr" shell), the texts RTL. Light-theme literals on the dark room: deep teal
 * #0b2d3a / #041e24, navy #172e5b, cream #fbf3e4, lime #8aff6b, gold #ffe27a → #f5b301.
 */
export function GameVideoPlayer({
  chapter,
  videos,
  playingId,
  onPlay,
  onBack,
}: {
  chapter: Chapter | null
  videos: Lesson[]
  playingId: string
  onPlay: (id: string) => void
  onBack: () => void
}) {
  const i = Math.max(0, videos.findIndex((v) => v.id === playingId))
  const current = videos[i]
  const next = videos[i + 1]
  const id = current ? youtubeId(videoSrc(current.videoUrl)) : undefined
  const listRef = useRef<HTMLOListElement>(null)

  // the one playing stays in view in the playlist
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>("[data-playing]")?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [playingId])

  const kind = (l: Lesson) => (l.kind === "exercice" ? "تمرين مصلّح" : "درس")

  return (
    <div
      dir="ltr"
      className="absolute inset-0 z-50 flex flex-col bg-[radial-gradient(ellipse_at_30%_20%,#123f4f,#041e24_70%)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
      // #123f4f → #041e24 — the deep teal lit at the screen's top left, a cinema dark behind the video
      style={{ paddingTop: "var(--gs-top)", paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 12px)", paddingBottom: "calc(var(--gs-bottom) + 10px)" }}
    >
      {/* back at the top LEFT, the chapter's name beside it */}
      <header className="flex h-14 shrink-0 items-center gap-3">
        <button type="button" onClick={onBack} data-uisfx="back" aria-label="رجوع" className={cn(gBtn, "size-11 shrink-0 rounded-full p-0")}>
          <ChevronLeft className="size-6" />
        </button>
        <p dir="rtl" className="flex min-w-0 items-center gap-2 text-[calc(9.6px*var(--ts))] font-black text-white">
          <img src={videosIcon} alt="" aria-hidden className="size-8 shrink-0 object-contain" draggable={false} />
          <span className="truncate">{chapter ? `فيديوهات · ${chapter.name}` : "فيديوهات"}</span>
        </p>
      </header>

      <div className="flex min-h-0 flex-1 gap-3">
        {/* the video, on the LEFT */}
        <section className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="relative min-h-0 flex-1">
            <div className="absolute inset-0 grid place-items-center [container-type:size]">
              {/* the largest 16:9 that fits the space (container units) */}
              <div className="aspect-video overflow-hidden rounded-[16px] border-2 border-[#172e5b] bg-black shadow-[0_10px_30px_rgb(0_0_0/.45)]" style={{ width: "min(100cqw, 100cqh * 16 / 9)" }}>
                {id ? (
                  <iframe
                    key={id + current?.id}
                    title={current?.title ?? "فيديو"}
                    src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="size-full"
                  />
                ) : (
                  <div className="grid size-full place-items-center text-[calc(8px*var(--ts))] font-bold text-white/70">الفيديو هذا مازال ما تزادش.</div>
                )}
              </div>
            </div>
          </div>
          {current && (
            <div className="flex shrink-0 items-center gap-3">
              {next && (
                <button
                  type="button"
                  data-uisfx="skip-next"
                  onClick={() => onPlay(next.id)}
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] px-4 text-[calc(8.6px*var(--ts))] font-black text-white shadow-[inset_0_3px_0_rgb(255_255_255/.6)] transition-transform [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill] active:scale-95"
                >
                  <SkipForward className="size-5 text-[#172e5b]" strokeWidth={2.6} fill="#172e5b" aria-hidden />
                  التالي
                </button>
              )}
              <div dir="rtl" className="min-w-0 flex-1 text-white">
                <p dir="auto" className="truncate text-start text-[calc(9.6px*var(--ts))] font-black">
                  {current.title}
                </p>
                <p className="text-[calc(7.4px*var(--ts))] font-bold text-white/65">
                  {kind(current)} · {i + 1}/{videos.length}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* the playlist, on the RIGHT — it scrolls */}
        <aside dir="rtl" className="flex w-[36%] max-w-[320px] shrink-0 flex-col overflow-hidden rounded-[16px] border-2 border-[#172e5b] bg-[#fbf3e4] text-[#172e5b]">
          <p className="shrink-0 border-b-2 border-[#172e5b]/10 px-3 py-2 text-[calc(8.4px*var(--ts))] font-black">
            فيديوهات أخرى <span className="font-bold text-[#586989]">· {videos.length}</span>
          </p>
          <ol ref={listRef} className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-2 [scrollbar-width:thin]">
            {videos.map((l, n) => {
              const on = l.id === current?.id
              const thumb = youtubeId(videoSrc(l.videoUrl))
              return (
                <li key={l.id} data-playing={on || undefined}>
                  <button
                    type="button"
                    data-uisfx={on ? "press" : "play"}
                    onClick={() => !on && onPlay(l.id)}
                    aria-current={on || undefined}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-[12px] border-2 p-1.5 text-start transition-[transform,border-color] active:scale-[.98]",
                      on ? "border-[#0491a5] bg-[#e6f6f8]" : "border-[#172e5b]/10 bg-white hover:border-[#0491a5]",
                      // #e6f6f8 — the teal at 10 % on white: the one playing
                    )}
                  >
                    <span className="relative h-11 w-[72px] shrink-0 overflow-hidden rounded-[8px] bg-[#0b2d3a]">
                      {thumb && <img src={`https://i.ytimg.com/vi/${thumb}/mqdefault.jpg`} alt="" aria-hidden className="size-full object-cover" loading="lazy" />}
                      <span className="absolute inset-0 grid place-items-center bg-black/25">
                        <PlayCircle className={cn("size-5", on ? "text-[#8aff6b]" : "text-white")} strokeWidth={2.4} aria-hidden />
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span dir="auto" className="block truncate text-start text-[calc(7.8px*var(--ts))] font-black">
                        {l.title}
                      </span>
                      <span className={cn("text-[calc(6.8px*var(--ts))] font-bold", on ? "text-[#0491a5]" : "text-[#586989]")}>
                        {on ? "يتعرض توّا" : `${n + 1} · ${kind(l)}`}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </aside>
      </div>
    </div>
  )
}
