import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { useIsMobile } from "@/lib/hooks"
import { ChartOrTable, Columns, nf } from "./charts"
import { useLiveStats, type LessonRef } from "./simulation"
import { dayShort } from "./days"

/**
 * One lesson, looked at closely: how many have it open NOW, how many opened it
 * today and on each of the last seven days, how many went to the end. Bottom
 * sheet on a phone, centred dialog on desktop — the kit's rule for overlays.
 */
export function LessonSheet({ lesson, onClose }: { lesson: LessonRef | null; onClose: () => void }) {
  const mobile = useIsMobile()
  const viewers = useLiveStats((s) => (lesson ? (s.lessonsNow.find((l) => l.ref.id === lesson.id)?.viewers ?? 0) : 0))
  const lessonDays = useLiveStats((s) => s.lessonDays)
  const change = (open: boolean) => {
    if (!open) onClose()
  }
  if (!lesson) return null

  const days = lessonDays(lesson.id, viewers)
  const labels = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return dayShort(d)
  })
  const description = `${lesson.subject} · ${lesson.level} · ${lesson.chapter}`

  const body = (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2.5">
        <Figure label="Ouvert maintenant" value={viewers} live />
        <Figure label="Ouvert aujourd'hui" value={days.today} />
        <Figure label="Vu jusqu'au bout" value={days.completion} suffix=" %" />
      </div>
      <div>
        <p className="mb-1 font-display text-[calc(14px*var(--ts))] font-bold text-ink">Les 7 derniers jours</p>
        <ChartOrTable table={days.week.map((v, i) => ({ label: labels[i], value: v }))} unit="ouvertures">
          <Columns
            values={days.week}
            labels={labels}
            unit="ouvertures"
            label={`Ouvertures du cours « ${lesson.title} » sur les 7 derniers jours`}
            height={160}
            highlight={6}
          />
        </ChartOrTable>
      </div>
      <p className="text-[calc(11px*var(--ts))] leading-relaxed text-ink-muted">
        Une ouverture = un élève qui ouvre le cours (une fois par jour et par élève). « Vu jusqu'au bout » = vidéo regardée à 90 % ou plus.
      </p>
    </div>
  )

  if (mobile) {
    return (
      <Sheet open onOpenChange={change}>
        <SheetContent side="bottom" className="max-h-[88dvh] gap-3 overflow-y-auto rounded-t-xl px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
          <span aria-hidden className="mx-auto h-1.5 w-12 rounded-full bg-neutral-200" />
          <SheetTitle dir="auto" className="font-display text-lg font-bold text-ink">
            {lesson.title}
          </SheetTitle>
          <SheetDescription dir="auto" className="-mt-2 text-sm text-ink-muted">
            {description}
          </SheetDescription>
          {body}
        </SheetContent>
      </Sheet>
    )
  }
  return (
    <Dialog open onOpenChange={change}>
      <DialogContent className="gap-3 rounded-xl sm:max-w-xl">
        <DialogTitle dir="auto" className="font-display text-lg font-bold text-ink">
          {lesson.title}
        </DialogTitle>
        <DialogDescription dir="auto" className="-mt-2 text-sm text-ink-muted">
          {description}
        </DialogDescription>
        {body}
      </DialogContent>
    </Dialog>
  )
}

function Figure({ label, value, suffix, live }: { label: string; value: number; suffix?: string; live?: boolean }) {
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2.5 shadow-sm">
      <p className="flex items-center gap-1.5 text-[calc(11px*var(--ts))] text-ink-muted">
        {live && <span className="size-2 rounded-full bg-danger-500" aria-hidden />}
        {label}
      </p>
      <p className="font-display text-[calc(20px*var(--ts))] font-bold text-ink">
        {nf.format(value)}
        {suffix}
      </p>
    </div>
  )
}
