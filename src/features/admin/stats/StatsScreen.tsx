import { useMemo, useState, type ReactNode } from "react"
import { Activity, BookOpen, CalendarDays, Clock, Eye, LogIn, MonitorPlay, Pause, Play, Radio, Search, Tag, Users, type LucideIcon } from "lucide-react"
import { PageHeader } from "@/components/kit/PageHeader"
import { EmptyState } from "@/components/kit/EmptyState"
import { Badge } from "@/components/kit/Badge"
import { DataTable, type Column } from "@/components/kit/DataTable"
import { useData } from "@/stores/useData"
import { cn } from "@/lib/utils"
import { AreaTrend, BarList, ChartOrTable, Columns, Sparkline, nf } from "./charts"
import { AREAS, HISTORY_DAYS, TICK_MS, isoDay, useLiveStats, useLiveStatsClock, type Catalog, type FeedEvent, type LessonRef } from "./simulation"
import { ago, dayLong, dayShort } from "./days"
import { LessonSheet } from "./LessonSheet"

const INPUT =
  "h-11 w-full rounded-md border border-input bg-input-bg px-3.5 text-ink placeholder:text-ink-muted focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-ring/20"

/**
 * Admin — Statistiques: who is on the platform right now and where, who has
 * which lesson open, and — day by day — who came to the replays.
 *
 * Two halves. « Maintenant » is live: it moves every few seconds. « Jour par
 * jour » is history: ONE filter row at its head picks the day, and every card
 * under it speaks of that day.
 *
 * Composed like the design system's « Dashboard / KPIs » page: page head → a
 * KPI row of stat cards → content cards, each titled section led by the brand
 * icon chip. The gradient is spent once, on the headline « en ligne » card.
 * Referenced screens: admin/Dashboard (stat tiles), admin/payments (filter
 * chips, search, table), shared/StatTile.
 *
 * The numbers are simulated (simulation.ts): the prototype has no backend.
 */
export default function AdminStatsScreen() {
  const { years, subjects, chapters, lessons, sessions, users } = useData()
  const catalog = useMemo<Catalog>(
    () => ({ years, subjects, chapters, lessons, sessions, studentNames: users.filter((u) => u.role === "student").map((u) => u.name) }),
    [years, subjects, chapters, lessons, sessions, users],
  )
  useLiveStatsClock(catalog)
  const ready = useLiveStats((s) => s.ready)
  const [lesson, setLesson] = useState<LessonRef | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Statistiques"
        subtitle="Qui est sur la plateforme en ce moment, ce qu'ils consultent, et qui vient aux replays jour après jour."
        action={<LiveControls />}
      />
      {!ready ? (
        <div className="h-96 animate-pulse rounded-lg bg-surface-muted" />
      ) : (
        <>
          <NowSection onLesson={setLesson} />
          <DaySection onLesson={setLesson} />
        </>
      )}
      <LessonSheet lesson={lesson} onClose={() => setLesson(null)} />
    </div>
  )
}

// ------------------------------------------------------------------- pieces

/** A content card with the design system's titled-section head. */
function Card({ icon: Icon, title, meta, action, className, children }: { icon: LucideIcon; title: string; meta?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-lg border border-border bg-surface p-5 shadow-sm", className)}>
      <header className="mb-4 flex items-center gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-brand-50 text-brand-600">
          <Icon className="size-3.5" />
        </span>
        <div className="min-w-0">
          <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-ink">{title}</h3>
          {meta && <p className="text-[calc(12px*var(--ts))] text-ink-muted">{meta}</p>}
        </div>
        {action && <div className="ms-auto shrink-0">{action}</div>}
      </header>
      {children}
    </section>
  )
}

function Tile({ icon: Icon, label, value, note, badge }: { icon: LucideIcon; label: string; value: string; note?: string; badge?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm">
      <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-600">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-display text-2xl font-bold leading-none text-ink">{value}</p>
        <p className="mt-1 line-clamp-2 text-[calc(12px*var(--ts))] leading-snug text-ink-muted">{label}</p>
        {note && <p className="truncate text-[calc(11px*var(--ts))] text-ink-muted/80">{note}</p>}
      </div>
      {badge}
    </div>
  )
}

function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <h2 id={id} className="font-display text-lg font-bold text-ink">
        {children}
      </h2>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

function LiveControls() {
  const paused = useLiveStats((s) => s.paused)
  const setPaused = useLiveStats((s) => s.setPaused)
  const updatedAt = useLiveStats((s) => s.updatedAt)
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Red = « now » in this system; it never speaks without its label. */}
      <Badge tone={paused ? "neutral" : "danger"} dot>
        {paused ? "En pause" : "En direct"}
      </Badge>
      <span className="hidden text-[calc(12px*var(--ts))] text-ink-muted sm:inline">
        mis à jour toutes les {TICK_MS / 1000} s · {updatedAt ? new Date(updatedAt).toLocaleTimeString("fr-FR") : "—"}
      </span>
      <button
        type="button"
        onClick={() => setPaused(!paused)}
        aria-pressed={paused}
        className="inline-flex h-11 items-center gap-2 rounded-md border border-border-strong bg-surface px-4 text-sm font-medium text-ink-subtle transition hover:border-brand-200 hover:text-brand-600 md:h-10"
      >
        {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
        {paused ? "Reprendre" : "Mettre en pause"}
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------- now

function NowSection({ onLesson }: { onLesson: (l: LessonRef) => void }) {
  const online = useLiveStats((s) => s.online)
  const lastHour = useLiveStats((s) => s.lastHour)
  const byArea = useLiveStats((s) => s.byArea)
  const byLevel = useLiveStats((s) => s.byLevel)
  const history = useLiveStats((s) => s.history)
  const recordingsNow = useLiveStats((s) => s.recordingsNow)
  const liveRooms = useLiveStats((s) => s.liveRooms)
  // Against ten minutes ago — the trend a glance needs, without a second axis.
  const tenAgo = lastHour.at(-11)?.online ?? lastHour[0]?.online ?? online
  const delta = online - tenAgo

  return (
    <section className="flex flex-col gap-4" aria-labelledby="now-title">
      <SectionTitle id="now-title">Maintenant</SectionTitle>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {/* The headline — the view's one gradient surface (the « active » stat card). */}
        <div className="relative col-span-2 overflow-hidden rounded-lg bg-grad p-4 text-ink-inverted shadow-brand lg:col-span-1">
          <span className="pointer-events-none absolute -bottom-4 -end-4 size-16 rounded-full border-[6px] border-white/15" />
          <p className="flex items-center gap-1.5 text-[calc(12px*var(--ts))] text-white/85">
            <span className="size-2 animate-pulse rounded-full bg-white" aria-hidden />
            En ligne maintenant
          </p>
          {/* Proportional digits: it reads as one number, not a table cell. */}
          <p className="mt-1 font-display text-5xl font-bold leading-none">{nf.format(online)}</p>
          <p className="mt-2 whitespace-nowrap text-[calc(12px*var(--ts))] text-white/85">
            {delta >= 0 ? "▲" : "▼"} {nf.format(Math.abs(delta))} en 10 min
          </p>
          <Sparkline values={lastHour.map((p) => p.online)} className="mt-1 h-8 w-full [&_path]:!stroke-white" />
        </div>
        <Tile icon={BookOpen} label="dans un cours" value={nf.format(byArea.lessons)} />
        <Tile icon={MonitorPlay} label="devant un replay" value={nf.format(byArea.recordings)} />
        <Tile icon={Radio} label="en direct" value={nf.format(byArea.live)} />
        <Tile icon={Users} label="visiteurs du jour" value={nf.format(history.at(-1)?.siteVisitors ?? 0)} note="élèves distincts" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card icon={Activity} title="Connectés — dernière heure" meta="minute par minute" className="lg:col-span-2">
          <ChartOrTable unit="connectés" table={[...lastHour].reverse().map((p) => ({ label: new Date(p.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }), value: p.online }))}>
            <AreaTrend points={lastHour} label={`Nombre de connectés sur la dernière heure, ${online} maintenant`} />
          </ChartOrTable>
        </Card>
        <Card icon={Eye} title="Où sont-ils ?" meta={`${nf.format(online)} connectés`}>
          <BarList unit="élèves" rows={AREAS.map((a) => ({ key: a.key, label: a.label, value: byArea[a.key] }))} />
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <OpenLessons onLesson={onLesson} />
        <Feed />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card icon={MonitorPlay} title="Replays en cours" meta={`${nf.format(byArea.recordings)} spectateurs`}>
          <BarList
            unit="en cours"
            limit={8}
            rows={recordingsNow.map((r) => ({ key: r.ref.id, label: r.ref.title, sub: `${r.ref.subject} · ${r.ref.level}`, value: r.viewers }))}
            empty={<EmptyState icon={MonitorPlay} title="Personne devant un replay" />}
          />
        </Card>
        <Card icon={Radio} title="Séances en direct" meta={liveRooms.length ? `${liveRooms.length} en cours` : "aucune en ce moment"}>
          <BarList
            unit="présents"
            rows={liveRooms.map((r, i) => ({ key: `${i}`, label: r.title, sub: `${r.subject} · ${r.level}`, value: r.attendees }))}
            empty={<EmptyState icon={Radio} title="Aucune séance en direct" description="Les séances du soir commencent généralement à 19:30." />}
          />
        </Card>
        <Card icon={Users} title="Par niveau" meta="connectés maintenant">
          <BarList unit="élèves" limit={8} rows={byLevel.map((l) => ({ key: l.name, label: l.name, value: l.online }))} />
        </Card>
      </div>
    </section>
  )
}

type LessonRow = { ref: LessonRef; viewers: number }

/** « Cours ouverts en ce moment » — every lesson someone has open, most first. */
function OpenLessons({ onLesson }: { onLesson: (l: LessonRef) => void }) {
  const lessonsNow = useLiveStats((s) => s.lessonsNow)
  const total = useLiveStats((s) => s.byArea.lessons)
  const [q, setQ] = useState("")
  const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  const shown = useMemo(() => {
    const k = fold(q.trim())
    return (k ? lessonsNow.filter((l) => fold(`${l.ref.title} ${l.ref.subject} ${l.ref.level} ${l.ref.chapter}`).includes(k)) : lessonsNow).slice(0, 12)
  }, [lessonsNow, q])
  const max = Math.max(1, ...shown.map((l) => l.viewers))

  const columns: Column<LessonRow>[] = [
    {
      key: "cours",
      header: "Cours",
      render: (l) => (
        <div className="min-w-0 max-w-[15rem] sm:max-w-[24rem]">
          {/* Titles are Arabic or French: each lays out in its own direction, so a
              long one loses its END, never its beginning — left-aligned like the
              rest of this French table. */}
          <p dir="auto" className="truncate text-left font-medium text-ink">
            {l.ref.title}
          </p>
          <p dir="auto" className="truncate text-left text-[calc(12px*var(--ts))] text-ink-muted">
            {l.ref.subject} · {l.ref.level} · {l.ref.chapter}
          </p>
        </div>
      ),
    },
    {
      key: "now",
      header: "En ce moment",
      headerClassName: "w-36",
      render: (l) => (
        <div className="flex w-32 items-center gap-2">
          <span className="w-7 shrink-0 text-end font-display font-bold tabular-nums text-ink">{nf.format(l.viewers)}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
            <div className="h-full rounded-full" style={{ width: `${(l.viewers / max) * 100}%`, background: "var(--color-brand-500)" }} />
          </div>
        </div>
      ),
    },
  ]

  return (
    <Card icon={BookOpen} title="Cours ouverts" meta={`${nf.format(total)} élèves dans ${nf.format(lessonsNow.length)} cours`} className="lg:col-span-2">
      <div className="relative mb-3 md:max-w-xs">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un cours, une matière, un niveau…" className={INPUT + " ps-9"} />
      </div>
      <DataTable
        columns={columns}
        rows={shown}
        rowKey={(l) => l.ref.id}
        onRowClick={(l) => onLesson(l.ref)}
        empty={<EmptyState icon={Search} title={q ? "Aucun cours ouvert ne correspond" : "Aucun cours ouvert en ce moment"} />}
      />
    </Card>
  )
}

const FEED_ICON: Record<FeedEvent["kind"], LucideIcon> = { lesson: BookOpen, recording: MonitorPlay, live: Radio, signin: LogIn, offer: Tag }

/**
 * What happened, in French — the name and the title wrapped in <bdi>: an
 * Arabic name or title inside a French sentence otherwise drags the guillemets
 * and the words around it into its own direction.
 */
function feedLine(e: FeedEvent): ReactNode {
  const quoted = (
    <>
      « <bdi>{e.what}</bdi> »
    </>
  )
  switch (e.kind) {
    case "lesson":
      return <>a ouvert le cours {quoted}</>
    case "recording":
      return <>regarde le replay {quoted}</>
    case "live":
      return <>a rejoint la séance {quoted}</>
    case "offer":
      return <>a demandé l'offre {quoted}</>
    default:
      return "vient de se connecter"
  }
}

function Feed() {
  const feed = useLiveStats((s) => s.feed)
  const updatedAt = useLiveStats((s) => s.updatedAt)
  return (
    <Card icon={Clock} title="Activité en direct" meta="se met à jour toute seule">
      <ul className="-me-2 flex max-h-[28rem] flex-col gap-1 overflow-y-auto pe-2">
        {feed.slice(0, 18).map((e) => {
          const Icon = FEED_ICON[e.kind]
          return (
            <li key={e.id} className="flex items-start gap-2.5 rounded-md px-1 py-1.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[9px] bg-brand-50 text-brand-600">
                <Icon className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[calc(13px*var(--ts))] leading-snug text-ink">
                  <bdi className="font-medium">{e.who}</bdi>{" "}
                  <span className="text-ink-subtle">{feedLine(e)}</span>
                </p>
                <p className="text-[calc(11px*var(--ts))] text-ink-muted">
                  {ago(e.at, updatedAt)}
                  {e.level ? (
                    <>
                      {" · "}
                      <bdi>{e.level}</bdi>
                    </>
                  ) : null}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

// ---------------------------------------------------------------------- day

function DaySection({ onLesson }: { onLesson: (l: LessonRef) => void }) {
  const history = useLiveStats((s) => s.history)
  const [day, setDay] = useState(isoDay(new Date()))
  const stats = history.find((d) => d.date === day) ?? history.at(-1)
  const last14 = history.slice(-14)
  if (!stats) return null
  const hours = stats.hourly
  const peak = hours.indexOf(Math.max(...hours))

  return (
    <section className="flex flex-col gap-4" aria-labelledby="day-title">
      <SectionTitle id="day-title">Jour par jour</SectionTitle>

      {/* ONE filter row for the section: every card under it speaks of this day. */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="-mx-1 flex min-w-0 flex-1 gap-2 overflow-x-auto scroll-touch px-1 pb-1">
          {[...history.slice(-6)].reverse().map((d) => {
            const active = d.date === stats.date
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => setDay(d.date)}
                aria-pressed={active}
                className={
                  "inline-flex h-9 shrink-0 items-center rounded-full border px-3.5 text-sm font-medium transition " +
                  (active ? "border-transparent bg-brand-600 text-ink-inverted" : "border-border-strong bg-surface text-ink-subtle hover:border-brand-200 hover:text-brand-600")
                }
              >
                {dayLong(d.date)}
              </button>
            )
          })}
        </div>
        <label className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm text-ink-muted">
          <CalendarDays className="size-4" />
          Autre jour
          <input
            type="date"
            value={stats.date}
            min={history[0]?.date}
            max={isoDay(new Date())}
            onChange={(e) => e.target.value && setDay(e.target.value)}
            className={INPUT + " h-10 w-auto"}
          />
        </label>
      </div>

      {stats.partial && (
        <p className="-mt-1 flex items-center gap-2 text-[calc(12px*var(--ts))] text-ink-muted">
          <Badge tone="info" dot>
            journée en cours
          </Badge>
          les chiffres d'aujourd'hui montent au fil des heures
        </p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile icon={Users} label="visiteurs des replays" value={nf.format(stats.recordingVisitors)} note="élèves distincts" />
        <Tile icon={MonitorPlay} label="replays regardés" value={nf.format(stats.recordingViews)} note={`${(stats.recordingViews / Math.max(1, stats.recordingVisitors)).toFixed(1).replace(".", ",")} par élève`} />
        <Tile icon={Clock} label="min en moyenne par replay" value={String(stats.avgWatchMin).replace(".", ",")} />
        <Tile icon={BookOpen} label="cours ouverts" value={nf.format(stats.lessonOpens)} note={`${nf.format(stats.siteVisitors)} visiteurs sur la plateforme`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card icon={Clock} title={`Replays heure par heure — ${dayLong(stats.date)}`} meta={hours[peak] ? `pic à ${peak}:00 — ${nf.format(hours[peak])} élèves` : "personne pour l'instant"}>
          <ChartOrTable unit="élèves" table={hours.map((v, h) => ({ label: `${h}:00 – ${h + 1}:00`, value: v }))}>
            <Columns
              values={hours}
              labels={hours.map((_, h) => `${h}h`)}
              tipLabels={hours.map((_, h) => `${h}:00 – ${h + 1}:00`)}
              unit="élèves"
              label={`Visiteurs des replays heure par heure, ${dayLong(stats.date)}`}
              every={3}
            />
          </ChartOrTable>
        </Card>
        <Card icon={CalendarDays} title="Visiteurs des replays — 14 jours" meta="cliquez sur un jour pour l'afficher">
          <ChartOrTable unit="élèves" table={[...last14].reverse().map((d) => ({ label: dayLong(d.date), value: d.recordingVisitors, note: d.partial ? "en cours" : undefined }))}>
            <Columns
              values={last14.map((d) => d.recordingVisitors)}
              labels={last14.map((d) => dayShort(new Date(`${d.date}T12:00:00`)))}
              tipLabels={last14.map((d) => dayLong(d.date))}
              unit="élèves"
              label="Visiteurs des replays sur les 14 derniers jours"
              highlight={last14.findIndex((d) => d.date === stats.date)}
              onPick={(i) => setDay(last14[i].date)}
              every={2}
            />
          </ChartOrTable>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card icon={MonitorPlay} title={`Replays les plus regardés — ${dayLong(stats.date)}`}>
          <BarList
            unit="vues"
            rows={stats.topRecordings.map((r) => ({ key: r.ref.id, label: r.ref.title, sub: `${r.ref.subject} · ${r.ref.level}`, value: r.views }))}
            empty={<EmptyState icon={MonitorPlay} title="Aucun replay ouvert ce jour-là" />}
          />
        </Card>
        <Card icon={BookOpen} title={`Cours les plus ouverts — ${dayLong(stats.date)}`} meta="cliquez sur un cours pour son détail">
          <BarList
            unit="ouvertures"
            onPick={(id) => {
              const l = stats.topLessons.find((x) => x.ref.id === id)
              if (l) onLesson(l.ref)
            }}
            rows={stats.topLessons.map((l) => ({ key: l.ref.id, label: l.ref.title, sub: `${l.ref.subject} · ${l.ref.level}`, value: l.opens }))}
            empty={<EmptyState icon={BookOpen} title="Aucun cours ouvert ce jour-là" />}
          />
        </Card>
      </div>
      <p className="text-[calc(12px*var(--ts))] text-ink-muted">
        Historique des {HISTORY_DAYS} derniers jours. Un « visiteur » compte une fois par jour, quel que soit le nombre de ses visites.
      </p>
    </section>
  )
}
