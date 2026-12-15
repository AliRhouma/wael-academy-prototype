import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Minus, Plus, Trash2, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import shopIcon from "@/assets/hud/shop.webp"
import { TabButton } from "../StudyPanel"
import { BOOK, LEVELS, bagCount, bookArt, booksOn, dt, levelCount, pageUrl, placeOf, shelfAr, useBookBag, type Book } from "./books"

/**
 * « Shop » — the Wael books (« كتب وائل »), the real catalogue of waeldocuments.com, as a game window (the
 * Shop's frame: folder tabs from the left, the coral ✕, the cream sheet).
 *
 * « الكتب »: the years down the start side (the student's own year open first), its sections as chips, then
 * the books — each its Scenario 3D book by subject, its code, a ribbon for its kind, its price in dinars.
 * A tap opens the book: its real cover, what it is and who it's for, « زيد للسلة », and « تصفّح الصفحات »,
 * which opens the page viewer on the sample pages the site shows (arrows, swipe, thumbnails, the keyboard).
 * « السلة »: the bag, its total, « أكّد الطلب ». « كتبي »: the books ordered, still browsable.
 *
 * Light-theme literals on painted art, as the other windows: navy #172e5b, cream #fbf3e4, deep teal #0b2d3a,
 * coral #e0584a, gold #f5b301, muted #586989.
 */
type Tab = "books" | "bag" | "mine"

const gold =
  "inline-flex items-center justify-center gap-1.5 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] px-4 font-black text-[#172e5b] shadow-[inset_0_3px_0_rgb(255_255_255/.55)] transition-transform active:scale-95 disabled:opacity-50"
const teal =
  "inline-flex items-center justify-center gap-1.5 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#2fc4d6,#0491a5_65%)] px-4 font-black text-white shadow-[inset_0_3px_0_rgb(255_255_255/.45)] transition-transform active:scale-95"
// #ffe27a → #f5b301 the game's gold button, #2fc4d6 → #0491a5 its teal one (wael-game-ui)

export function BooksPanel({ yearId, onSay, onClose }: { yearId?: string; onSay: (text: string) => void; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("books")
  const home = placeOf(yearId)
  const [level, setLevel] = useState(home.level)
  const [section, setSection] = useState<string | undefined>(home.section)
  const [open, setOpen] = useState<Book | null>(null)
  const [viewer, setViewer] = useState<{ book: Book; at: number } | null>(null)
  const bag = useBookBag((s) => s.bag)
  const mine = useBookBag((s) => s.mine)

  const lv = LEVELS.find((l) => l.id === level)!
  const shelf = lv.sections ? (section ?? lv.sections[0].id) : lv.id
  const books = useMemo(() => booksOn(shelf), [shelf])
  // the open year (and its sections) scrolled into view — the bac sits at the bottom of the rail
  const rail = useRef<HTMLElement>(null)
  useEffect(() => {
    rail.current?.querySelector<HTMLElement>(`[data-level="${level}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [level, tab, open])

  const go = (t: Tab) => {
    if (t === tab && !open) return
    sfx("select")
    setOpen(null)
    setTab(t)
  }

  return (
    <div className="absolute inset-0 z-50 grid place-items-center" dir="ltr" style={{ padding: "calc(var(--gs-top) + 8px) calc(var(--gs-right) + 16px) calc(var(--gs-bottom) + 8px) calc(var(--gs-left) + 16px)" }}>
      <button type="button" aria-label="سكّر" data-uisfx="close" onClick={onClose} className="absolute inset-0 cursor-default bg-[#041e24]/45 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200" />
      <section
        dir="rtl"
        lang="ar"
        aria-label="كتب وائل"
        className="relative flex h-full max-h-[410px] w-full max-w-[800px] flex-col rounded-[20px] border-2 border-[#172e5b] bg-[#0b2d3a] p-2 shadow-[0_14px_40px_rgb(0_0_0/.45)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-200"
      >
        {/* the folder tabs from the LEFT, the ✕ at the top RIGHT */}
        <div dir="ltr" className="flex items-end gap-1.5 px-1" role="tablist">
          <TabButton on={tab === "books"} label="كتب وائل" icon={bookArt("math")} onClick={() => go("books")} />
          <TabButton
            on={tab === "bag"}
            label={bagCount(bag) ? `السلة · ${bagCount(bag)}` : "السلة"}
            icon={shopIcon}
            onClick={() => go("bag")}
          />
          <TabButton on={tab === "mine"} label="كتبي" icon={bookArt("pack")} onClick={() => go("mine")} />
          <button
            type="button"
            onClick={onClose}
            data-uisfx="close"
            aria-label="سكّر"
            className="ml-auto mb-1.5 grid size-10 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-[linear-gradient(#ff8a7a,#e0584a_60%)] text-white shadow-[inset_0_3px_0_rgb(255_255_255/.45)] transition-transform active:scale-95"
            // #ff8a7a → #e0584a — the brand coral, the city-builder's red close button
          >
            <X className="size-6" strokeWidth={3.4} />
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 overflow-hidden rounded-[14px] rounded-tl-none border-2 border-[#172e5b] bg-[#fbf3e4] text-[#172e5b]">
          {open ? (
            <BookPage
              key={open.id}
              book={open}
              onBack={() => {
                sfx("back")
                setOpen(null)
              }}
              onPages={(at) => {
                sfx("open")
                setViewer({ book: open, at })
              }}
              onSay={onSay}
            />
          ) : tab === "books" ? (
            <>
              {/* the years, down the start side; the student's own is marked. A year with sections (2ème, 3ème, bac)
                  opens them under it, as a dropdown list */}
              <nav ref={rail} aria-label="السنوات" className="flex w-[148px] shrink-0 flex-col gap-1 overflow-y-auto overscroll-contain border-e-2 border-[#172e5b]/15 p-1.5">
                {LEVELS.map((l) => {
                  const on = l.id === level
                  return (
                    <div key={l.id} data-level={l.id} className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (on) return
                          sfx(l.sections ? "expand" : "select")
                          setLevel(l.id)
                          setSection(l.id === home.level ? home.section : l.sections?.[0].id)
                        }}
                        aria-current={on && !l.sections ? true : undefined}
                        aria-expanded={l.sections ? on : undefined}
                        className={cn(
                          "flex min-h-9 items-center gap-1 rounded-[10px] border-2 px-2 text-start text-[calc(7.8px*var(--ts))] font-black leading-tight transition-colors",
                          on ? "border-[#172e5b] bg-[#172e5b] text-white" : "border-transparent hover:bg-[#172e5b]/8",
                        )}
                      >
                        <span className="flex-1">{l.ar}</span>
                        {l.id === home.level && <span aria-label="سنتك" className={cn("size-2 shrink-0 rounded-full", on ? "bg-[#8cc614]" : "bg-[#0491a5]")} />}
                        {l.sections ? (
                          <ChevronDown className={cn("size-4 shrink-0 transition-transform", on ? "rotate-180 text-white/80" : "text-[#586989]")} strokeWidth={3} />
                        ) : (
                          <span className={cn("tabular-nums text-[calc(6.8px*var(--ts))]", on ? "text-white/70" : "text-[#586989]")}>{levelCount(l)}</span>
                        )}
                      </button>
                      {on && l.sections && (
                        <ul className="ms-2 flex flex-col gap-0.5 border-s-2 border-[#172e5b]/20 ps-1.5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1">
                          {l.sections.map((x) => {
                            const here = x.id === shelf
                            return (
                              <li key={x.id}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (here) return
                                    sfx("select")
                                    setSection(x.id)
                                  }}
                                  aria-current={here || undefined}
                                  className={cn(
                                    "flex min-h-8 w-full items-center gap-1 rounded-[8px] px-2 text-start text-[calc(7.2px*var(--ts))] font-black transition-colors",
                                    here ? "bg-[#0491a5] text-white" : "text-[#172e5b] hover:bg-[#172e5b]/8",
                                  )}
                                >
                                  <span className="flex-1">{x.ar}</span>
                                  {x.id === yearId && <span aria-label="شعبتك" className={cn("size-2 shrink-0 rounded-full", here ? "bg-[#8cc614]" : "bg-[#0491a5]")} />}
                                </button>
                              </li>
                            )
                          })}
                        </ul>
                      )}
                    </div>
                  )
                })}
              </nav>

              <div className="flex min-w-0 flex-1 flex-col gap-2 p-2">
                <header className="flex shrink-0 items-center gap-2">
                  <h2 className="flex-1 text-[calc(9.4px*var(--ts))] font-black">{lv.sections ? `${lv.ar} · ${lv.sections.find((x) => x.id === shelf)?.ar}` : lv.ar}</h2>
                  <span className="shrink-0 text-[calc(7.4px*var(--ts))] font-bold text-[#586989]">{books.length} كتاب</span>
                </header>

                {books.length ? (
                  <ul key={shelf} className="grid min-h-0 flex-1 auto-rows-min grid-cols-4 gap-2 overflow-y-auto overscroll-contain pb-1">
                    {books.map((b, i) => (
                      <li key={b.id} className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                        <BookCard
                          book={b}
                          copies={bag[b.id] ?? 0}
                          onClick={() => {
                            sfx("open")
                            setOpen(b)
                          }}
                        />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty art={bookArt("trimestre")} title="مازال ما ثمّاش كتب لهالشعبة" line="شوف السنوات الأخرى، ولا ارجع قريب" />
                )}
              </div>
            </>
          ) : tab === "bag" ? (
            <BagView
              onOpen={(b) => {
                sfx("open")
                setOpen(b)
              }}
              onBrowse={() => go("books")}
              onOrdered={(n) => {
                setTab("mine")
                onSay(n > 1 ? `طلبك تبعث · ${n} كتب · باش نكلّموك باش نوصّلوهملك` : "طلبك تبعث · باش نكلّموك باش نوصّلوهولك")
              }}
            />
          ) : (
            <MineView
              ids={mine}
              onOpen={(b) => {
                sfx("open")
                setOpen(b)
              }}
              onBrowse={() => go("books")}
            />
          )}

          {viewer && (
            <PageViewer
              book={viewer.book}
              start={viewer.at}
              onClose={() => {
                sfx("close")
                setViewer(null)
              }}
            />
          )}
        </div>
      </section>
    </div>
  )
}

/** A book on the shelf: its 3D book on a soft sky, its title, its price; « ×n » when it's in the bag. */
function BookCard({ book: b, copies, onClick }: { book: Book; copies: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn("flex h-full w-full flex-col overflow-hidden rounded-[14px] border-2 border-[#172e5b] bg-white text-start transition-transform active:scale-95", b.out && "opacity-70")}
    >
      {/* a soft sky behind the book (#cfeef5 → #f3fbf0: the town's sky and grass, light) */}
      <span className="relative block h-[76px] w-full shrink-0 bg-[linear-gradient(#cfeef5,#f3fbf0)]">
        <img src={bookArt(b.subject)} alt="" aria-hidden draggable={false} className="absolute inset-x-0 top-1 mx-auto h-[62px] w-auto select-none object-contain drop-shadow-[0_3px_3px_rgb(0_0_0/.2)]" />
        {copies > 0 && (
          <span aria-label={`${copies} في السلة`} className="absolute end-1 top-1 rounded-full border-2 border-[#172e5b] bg-[#8cc614] px-1.5 text-[calc(6.8px*var(--ts))] font-black tabular-nums text-[#172e5b]">
            ×{copies}
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-0.5 px-2 pb-1.5 pt-1">
        <span dir="auto" className="line-clamp-2 text-[calc(7.2px*var(--ts))] font-black leading-snug">
          {b.title}
        </span>
        <span className="mt-auto flex items-baseline gap-1.5 pt-0.5 text-[calc(7.8px*var(--ts))] font-black tabular-nums">
          {b.out ? <span className="text-[#e0584a]">نفد</span> : dt(b.price)}
          {b.was && !b.out && <s className="text-[calc(6.6px*var(--ts))] font-bold text-[#586989]">{dt(b.was)}</s>}
        </span>
      </span>
    </button>
  )
}

/**
 * One book: a big page on the start side (the cover first), what it is and who it's for, ALL its pages as
 * thumbnails in rows under that (no side scroll), the price and « زيد للسلة ». A thumbnail shows its page in
 * place of the cover; a tap on the big page opens it full size in the viewer (to zoom).
 */
function BookPage({ book: b, onBack, onPages, onSay }: { book: Book; onBack: () => void; onPages: (at: number) => void; onSay: (t: string) => void }) {
  const copies = useBookBag((s) => s.bag[b.id] ?? 0)
  const add = useBookBag((s) => s.add)
  const less = useBookBag((s) => s.less)
  const [sel, setSel] = useState(0)
  const [broken, setBroken] = useState<Record<number, boolean>>({})
  const n = b.pages.length
  const shown = n && !broken[sel] ? b.pages[sel] : null

  return (
    <div className="flex min-w-0 flex-1 gap-3 p-2.5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-left-3 motion-safe:duration-200">
      {/* the selected page (the cover first) — a tap opens it full size */}
      <div className="relative flex w-[36%] shrink-0 flex-col">
        <button
          type="button"
          onClick={() => (shown ? onPages(sel) : undefined)}
          disabled={!shown}
          aria-label={shown ? "كبّر الصفحة" : undefined}
          className="relative grid min-h-0 flex-1 cursor-zoom-in place-items-center overflow-hidden rounded-[14px] border-2 border-[#172e5b] bg-[linear-gradient(#cfeef5,#f3fbf0)] p-2 disabled:cursor-default"
        >
          {shown ? (
            <img
              key={sel}
              src={pageUrl(shown)}
              alt={sel === 0 ? "الغلاف" : `صفحة ${sel + 1}`}
              onError={() => setBroken((x) => ({ ...x, [sel]: true }))}
              className="max-h-full max-w-full rounded-[6px] object-contain shadow-[0_4px_14px_rgb(0_0_0/.25)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200"
            />
          ) : (
            <img src={bookArt(b.subject)} alt="" aria-hidden className="size-[78%] object-contain drop-shadow-[0_4px_4px_rgb(0_0_0/.2)]" />
          )}
          {n > 1 && (
            <span className="absolute bottom-2 start-2 rounded-full border-2 border-[#172e5b] bg-white/95 px-2 py-0.5 text-[calc(7px*var(--ts))] font-black tabular-nums">
              {sel === 0 ? "الغلاف" : `صفحة ${sel + 1}`} <span className="text-[#586989]">/ {n}</span>
            </span>
          )}
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start gap-2">
          <button type="button" onClick={onBack} aria-label="رجوع" className="grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-white transition-transform active:scale-95">
            <ArrowRight className="size-5" strokeWidth={3} />
          </button>
          <h2 dir="auto" className="min-w-0 flex-1 pt-1 text-[calc(9.6px*var(--ts))] font-black leading-snug">{b.title}</h2>
        </div>
        <p className="text-[calc(7.4px*var(--ts))] font-bold text-[#586989]">
          لـ: {b.shelves.map(shelfAr).join(" · ")}
        </p>

        {/* every page, in rows — a tap shows it in place of the cover */}
        {n > 1 && (
          <ul
            className="grid min-h-0 content-start gap-2 p-0.5"
            // every page on screen, two rows at most: as many columns as half the pages, never wider than 58 px (two rows fit the phone height)
            style={{ gridTemplateColumns: `repeat(${n <= 7 ? n : Math.ceil(n / 2)}, minmax(0, 58px))` }}
            aria-label="صفحات الكتاب"
          >
            {b.pages.map((p, i) => (
              <li key={p}>
                <button
                  type="button"
                  onClick={() => {
                    if (i === sel) return
                    sfx("select")
                    setSel(i)
                  }}
                  aria-label={i === 0 ? "الغلاف" : `الصفحة ${i + 1}`}
                  aria-current={i === sel || undefined}
                  className={cn(
                    "block aspect-[3/4] w-full overflow-hidden rounded-[8px] border-2 bg-white transition-transform active:scale-95",
                    i === sel ? "border-[#f5b301] ring-2 ring-[#f5b301]/40" : "border-[#172e5b]/25 hover:border-[#0491a5]",
                  )}
                >
                  <img src={pageUrl(p)} alt="" loading="lazy" className="size-full object-cover object-top" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex shrink-0 flex-wrap items-center gap-2">
          <span className="me-auto flex items-baseline gap-2 text-[calc(12px*var(--ts))] font-black tabular-nums">
            {dt(b.price)}
            {b.was && <s className="text-[calc(8px*var(--ts))] font-bold text-[#586989]">{dt(b.was)}</s>}
          </span>
          {b.out ? (
            <span className="inline-flex h-11 items-center rounded-[12px] bg-[#e0584a]/15 px-3 text-[calc(8.4px*var(--ts))] font-black text-[#c8191c]">نفد من المخزن</span>
          ) : copies === 0 ? (
            <button
              type="button"
              onClick={() => {
                sfx("add-to-cart")
                add(b.id)
                onSay("تزاد للسلة")
              }}
              className={cn(gold, "h-11 text-[calc(8.4px*var(--ts))]")}
            >
              زيد للسلة
            </button>
          ) : (
            <Stepper n={copies} onMore={() => add(b.id)} onLess={() => less(b.id)} />
          )}
        </div>
      </div>
    </div>
  )
}

/** The pages, big: arrows (next on the LEFT, the Arabic way), a swipe, the thumbnails, ← → and Esc. */
function PageViewer({ book: b, start, onClose }: { book: Book; start: number; onClose: () => void }) {
  const [at, setAt] = useState(start)
  /** a tap on the page reads it full width (it scrolls); another tap, or a new page, fits it again */
  const [zoom, setZoom] = useState(false)
  const [loaded, setLoaded] = useState<Record<number, boolean>>({})
  const n = b.pages.length
  const down = useRef<number | null>(null)
  const strip = useRef<HTMLUListElement>(null)
  const step = (d: number) => {
    const to = Math.max(0, Math.min(n - 1, at + d))
    if (to === at) return
    sfx("swipe")
    setZoom(false)
    setAt(to)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowLeft") step(1)
      else if (e.key === "ArrowRight") step(-1)
    }
    window.addEventListener("keydown", key)
    return () => window.removeEventListener("keydown", key)
  })
  useEffect(() => {
    strip.current?.querySelector<HTMLElement>(`[data-at="${at}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" })
  }, [at])

  return (
    <div
      role="dialog"
      aria-label="صفحات الكتاب"
      className="absolute inset-0 z-20 flex flex-col gap-1.5 bg-[#0b2d3a] p-2 text-white motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-150"
    >
      <div className="flex shrink-0 items-center gap-2">
        <span dir="auto" className="min-w-0 flex-1 truncate text-[calc(7.8px*var(--ts))] font-bold text-white/80">{b.title}</span>
        <span className="shrink-0 text-[calc(8px*var(--ts))] font-black tabular-nums">
          {at === 0 ? "الغلاف" : `صفحة ${at + 1}`} <span className="text-white/60">/ {n}</span>
        </span>
        <button type="button" onClick={onClose} aria-label="سكّر الصفحات" className="grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-[linear-gradient(#ff8a7a,#e0584a_60%)] transition-transform active:scale-95">
          <X className="size-5" strokeWidth={3.4} />
        </button>
      </div>

      <div className="relative min-h-0 flex-1">
        <div
          className={cn("absolute inset-0 flex justify-center px-[60px]", zoom ? "overflow-y-auto overscroll-contain items-start" : "touch-pan-y items-center")}
          onPointerDown={(e) => (down.current = zoom ? null : e.clientX)}
          onPointerUp={(e) => {
            if (down.current === null) return
            const dx = e.clientX - down.current
            down.current = null
            if (Math.abs(dx) > 40) step(dx > 0 ? 1 : -1)
          }}
        >
          {!loaded[at] && <span aria-hidden className="absolute h-[86%] w-[40%] animate-pulse self-center rounded-[6px] bg-white/10" />}
          <button
            type="button"
            onClick={() => {
              sfx(zoom ? "collapse" : "expand")
              setZoom(!zoom)
            }}
            aria-label={zoom ? "رجّع الصفحة كاملة" : "كبّر الصفحة"}
            className={cn("shrink-0", zoom ? "w-full max-w-[640px] cursor-zoom-out py-1" : "flex h-full max-w-full cursor-zoom-in items-center")}
          >
            <img
              key={at}
              src={pageUrl(b.pages[at])}
              alt={at === 0 ? "الغلاف" : `صفحة ${at + 1}`}
              draggable={false}
              onLoad={() => setLoaded((l) => ({ ...l, [at]: true }))}
              className={cn(
                "select-none rounded-[6px] bg-white object-contain shadow-[0_8px_30px_rgb(0_0_0/.5)] transition-opacity duration-200",
                zoom ? "h-auto w-full" : "max-h-full max-w-full",
                loaded[at] ? "opacity-100" : "opacity-0",
              )}
            />
          </button>
        </div>
        {!zoom && loaded[at] && (
          <span aria-hidden className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-2 py-0.5 text-[calc(6.8px*var(--ts))] font-bold text-white/90">
            اضغط على الصفحة باش تكبّرها
          </span>
        )}
        {/* next on the LEFT, back on the RIGHT (RTL); outside the scroll, so they stay put when zoomed */}
        <button type="button" onClick={() => step(1)} disabled={at >= n - 1} aria-label="الصفحة الجاية" className={cn(teal, "absolute left-1 top-1/2 size-12 -translate-y-1/2 rounded-full px-0 disabled:opacity-30")}>
          <ChevronLeft className="size-7" strokeWidth={3.4} />
        </button>
        <button type="button" onClick={() => step(-1)} disabled={at <= 0} aria-label="الصفحة اللي قبل" className={cn(teal, "absolute right-1 top-1/2 size-12 -translate-y-1/2 rounded-full px-0 disabled:opacity-30")}>
          <ChevronRight className="size-7" strokeWidth={3.4} />
        </button>
      </div>

      {n > 1 && (
        <ul ref={strip} className="flex shrink-0 justify-center gap-1.5 overflow-x-auto overscroll-contain" aria-label="كل الصفحات">
          {b.pages.map((p, i) => (
            <li key={p} data-at={i} className="shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (i === at) return
                  sfx("select")
                  setZoom(false)
                  setAt(i)
                }}
                aria-label={i === 0 ? "الغلاف" : `الصفحة ${i + 1}`}
                aria-current={i === at || undefined}
                className={cn("block h-[44px] w-[32px] overflow-hidden rounded-[4px] border-2 bg-white transition-all", i === at ? "border-[#f5b301] scale-110" : "border-transparent opacity-60 hover:opacity-100")}
              >
                <img src={pageUrl(p)} alt="" loading="lazy" className="size-full object-cover object-top" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** « السلة »: the books picked, the total in dinars, « أكّد الطلب ». */
function BagView({ onOpen, onBrowse, onOrdered }: { onOpen: (b: Book) => void; onBrowse: () => void; onOrdered: (n: number) => void }) {
  const bag = useBookBag((s) => s.bag)
  const add = useBookBag((s) => s.add)
  const less = useBookBag((s) => s.less)
  const remove = useBookBag((s) => s.remove)
  const order = useBookBag((s) => s.order)
  const books = Object.keys(bag).map((id) => BOOK.get(Number(id))!).filter(Boolean)
  const copies = bagCount(bag)
  const total = books.reduce((t, b) => t + b.price * bag[b.id], 0)
  const saved = books.reduce((t, b) => t + (b.was ? (b.was - b.price) * bag[b.id] : 0), 0)

  if (!books.length) return <Empty art={shopIcon} title="السلة فارغة" line="اختار كتبك من « كتب وائل » وزيدهم هنا" cta="شوف الكتب" onCta={onBrowse} />

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2 p-2">
      <ul className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain">
        {books.map((b) => (
          <li key={b.id} className="flex items-center gap-2 rounded-[12px] border-2 border-[#172e5b] bg-white p-1.5 motion-safe:animate-in motion-safe:fade-in-0">
            <button type="button" onClick={() => onOpen(b)} className="flex min-w-0 flex-1 items-center gap-2 text-start">
              <img src={bookArt(b.subject)} alt="" aria-hidden className="size-11 shrink-0 object-contain" />
              <span className="min-w-0 flex-1">
                <span dir="auto" className="block truncate text-[calc(7.6px*var(--ts))] font-black">{b.title}</span>
                <span className="text-[calc(7px*var(--ts))] font-bold tabular-nums text-[#586989]">{dt(b.price)}</span>
              </span>
            </button>
            <Stepper n={bag[b.id]} onMore={() => add(b.id)} onLess={() => less(b.id)} small />
            <span className="w-[64px] shrink-0 text-end text-[calc(8.4px*var(--ts))] font-black tabular-nums">{dt(b.price * bag[b.id])}</span>
            <button
              type="button"
              onClick={() => {
                sfx("remove-from-cart")
                remove(b.id)
              }}
              aria-label="نحّي الكتاب من السلة"
              className="grid size-10 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-[#ffe6e6] text-[#c8191c] transition-transform active:scale-95"
              // #ffe6e6 / #c8191c — the live red family, soft
            >
              <Trash2 className="size-4.5" strokeWidth={2.8} />
            </button>
          </li>
        ))}
      </ul>
      <footer className="flex shrink-0 items-center gap-3 rounded-[12px] bg-white/70 px-2 py-1.5">
        <span className="flex flex-col">
          <span className="text-[calc(7px*var(--ts))] font-bold text-[#586989]">المجموع · {copies} {copies > 1 ? "كتب" : "كتاب"}</span>
          <span className="text-[calc(12px*var(--ts))] font-black tabular-nums">{dt(total)}</span>
        </span>
        {saved > 0 && <span className="rounded-full bg-[#8cc614]/25 px-2 py-0.5 text-[calc(7px*var(--ts))] font-black">ربحت {dt(saved)}</span>}
        <button
          type="button"
          onClick={() => {
            sfx("purchase")
            onOrdered(order())
          }}
          className={cn(gold, "ms-auto h-12 text-[calc(9px*var(--ts))]")}
        >
          أكّد الطلب
        </button>
      </footer>
    </div>
  )
}

/** « كتبي »: the books ordered, to read their pages again. */
function MineView({ ids, onOpen, onBrowse }: { ids: number[]; onOpen: (b: Book) => void; onBrowse: () => void }) {
  if (!ids.length) return <Empty art={bookArt("pack")} title="مازلت ما طلبت حتى كتاب" line="الكتب اللي تطلبها تتلمّ هوني" cta="شوف الكتب" onCta={onBrowse} />
  return (
    <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-5 gap-2 overflow-y-auto overscroll-contain p-2">
      {ids.map((id) => {
        const b = BOOK.get(id)
        return b ? (
          <li key={id}>
            <BookCard book={b} copies={0} onClick={() => onOpen(b)} />
          </li>
        ) : null
      })}
    </ul>
  )
}

function Empty({ art, title, line, cta, onCta }: { art: string; title: string; line: string; cta?: string; onCta?: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-1.5 p-4 text-center">
      <img src={art} alt="" aria-hidden className="size-20 object-contain drop-shadow-[0_4px_4px_rgb(0_0_0/.2)]" />
      <p className="text-[calc(9.4px*var(--ts))] font-black">{title}</p>
      <p className="text-[calc(7.6px*var(--ts))] font-bold text-[#586989]">{line}</p>
      {cta && onCta && (
        <button type="button" onClick={onCta} className={cn(teal, "mt-1 h-11 text-[calc(8.4px*var(--ts))]")}>
          {cta}
        </button>
      )}
    </div>
  )
}

/** − n + : how many copies in the bag (the last − takes the book out). */
function Stepper({ n, onMore, onLess, small }: { n: number; onMore: () => void; onLess: () => void; small?: boolean }) {
  const btn = cn("grid shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] transition-transform active:scale-95", small ? "size-9" : "size-11")
  return (
    <div className="flex shrink-0 items-center gap-1.5" role="group" aria-label="كمّية">
      <button
        type="button"
        onClick={() => {
          sfx("remove-from-cart")
          onLess()
        }}
        aria-label="نسخة أقل"
        className={cn(btn, "bg-white")}
      >
        <Minus className="size-4" strokeWidth={3.4} />
      </button>
      <span className={cn("min-w-7 text-center font-black tabular-nums", small ? "text-[calc(9px*var(--ts))]" : "text-[calc(11px*var(--ts))]")} aria-live="polite">
        {n}
      </span>
      <button
        type="button"
        onClick={() => {
          sfx("add-to-cart")
          onMore()
        }}
        aria-label="نسخة زيادة"
        className={cn(btn, "bg-[linear-gradient(#d4f36b,#8cc614_65%)] shadow-[inset_0_3px_0_rgb(255_255_255/.55)]")}
        // the game's lime (#d4f36b → #8cc614): « + » is the one action here
      >
        <Plus className="size-4" strokeWidth={3.4} />
      </button>
    </div>
  )
}
