import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { videoSrc, youtubeId } from "@/data/media"
import type { Lesson } from "@/data/types"
import type { Task } from "./content"
import { KIND_ART } from "./art"
import { BackButton, lime, panel } from "./parts"

/** Watch: the video on the LEFT as in the tower's player; on the RIGHT what to take from it, and the way on. */
export function VideoTask({ task, notion, lesson, onBack, onDone }: { task: Extract<Task, { kind: "video" }>; notion: string; lesson?: Lesson; onBack: () => void; onDone: () => void }) {
  const id = youtubeId(videoSrc(lesson?.videoUrl))
  return (
    <div
      dir="ltr"
      className="absolute inset-0 z-30 flex flex-col bg-[radial-gradient(ellipse_at_30%_20%,#123f4f,#041e24_70%)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
      style={{ paddingTop: "calc(var(--gs-top) + 6px)", paddingLeft: "calc(var(--gs-left) + 12px)", paddingRight: "calc(var(--gs-right) + 12px)", paddingBottom: "calc(var(--gs-bottom) + 10px)" }}
    >
      <header className="mb-2 flex h-11 shrink-0 items-center gap-3">
        <BackButton onClick={onBack} label="رجوع للثنية" />
        <p dir="rtl" className="flex items-center gap-2 text-[calc(9.6px*var(--ts))] font-black text-white">
          <img src={KIND_ART.video} alt="" className="size-9" draggable={false} />
          {task.title}
        </p>
      </header>
      <div className="flex min-h-0 flex-1 gap-3">
        <div className="relative min-w-0 flex-1">
          <div className="absolute inset-0 grid place-items-center [container-type:size]">
            <div className="aspect-video overflow-hidden rounded-[16px] border-2 border-[#172e5b] bg-black" style={{ width: "min(100cqw, 100cqh * 16 / 9)" }}>
              <iframe
                title={task.title}
                src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="size-full"
              />
            </div>
          </div>
        </div>
        <aside dir="rtl" className={cn(panel, "flex w-[34%] max-w-[310px] shrink-0 flex-col gap-2 p-3")}>
          <p dir="ltr" lang="fr" className="text-start text-[calc(10px*var(--ts))] font-black leading-tight">
            {notion}
          </p>
          <p className="text-[calc(7.6px*var(--ts))] font-bold text-[#586989]">في الفيديو هذا ركّز على:</p>
          <ul dir="ltr" lang="fr" className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto [scrollbar-width:none]">
            {task.points.map((p) => (
              <li key={p} className="flex items-start gap-2 text-[calc(8px*var(--ts))] font-bold leading-snug">
                <Check className="mt-0.5 size-4 shrink-0 text-[#0491a5]" strokeWidth={4} aria-hidden />
                {p}
              </li>
            ))}
          </ul>
          <button type="button" data-uisfx="success" onClick={onDone} className={cn(lime, "w-full shrink-0 px-2")}>
            كمّلت الفيديو
          </button>
        </aside>
      </div>
    </div>
  )
}
