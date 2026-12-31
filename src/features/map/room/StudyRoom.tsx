import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { Check, ChevronLeft, ChevronRight, Copy, Hand, Headphones, HeadphoneOff, ImagePlus, LogOut, MessageCircle, Mic, MicOff, Pencil, SendHorizontal, Undo2, UserPlus, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import avatarArt from "@/assets/hud/avatar.webp"
import bg from "@/assets/room/bg.webp"
import serieArt from "@/assets/room/serie.webp"
import joinArt from "@/assets/room/join.webp"
import { coral, cream, gold, lime } from "./ui"
import { roomDocs, type RoomDoc } from "./roomDocs"
import { FRIEND, FRIENDS, useRoom, type RoomMessage } from "./roomStore"
import { SharedPage } from "./SharedPage"
import { useFriends } from "./useFriends"

const INKS = ["#0491a5", "#e0584a", "#172e5b"]

/**
 * The study room, laid out like a voice channel: who is here and my voice controls on the left, the shared
 * document in the middle (everyone on the same page, everyone's pen), the chat on the right. Back keeps the
 * room open behind the town; the coral door leaves it.
 */
export function StudyRoom({ myName, yearId, onSay, onBack, onLeave }: { myName: string; yearId: string; onSay: (t: string) => void; onBack: () => void; onLeave: () => void }) {
  const room = useRoom((s) => s.room)!
  const own = useRoom((s) => s.own)
  const act = useRoom.getState()
  const docs = useMemo(() => [...own, ...roomDocs(yearId)], [own, yearId])
  const doc = docs.find((d) => d.id === room.docId) ?? null
  const { talking, typing, pointer } = useFriends(doc)

  const [mic, setMic] = useState(true)
  const [sound, setSound] = useState(true)
  const [chat, setChat] = useState(true)
  const [seen, setSeen] = useState(room.messages.length)
  const [sheet, setSheet] = useState<"invite" | "docs" | null>(room.mine && !room.members.length ? "invite" : null)
  const [pen, setPen] = useState<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null)

  const count = room.messages.length
  useEffect(() => {
    if (chat) setSeen(count)
  }, [chat, count])
  // a new page starts at its top
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [room.docId, room.page])

  const strokes = room.strokes[`${room.docId}:${room.page}`] ?? []
  const turn = (d: number) => {
    sfx("swipe")
    act.setPage(room.page + d)
  }

  return (
    <div className="absolute inset-0 z-50 overflow-hidden bg-[#0b2d3a]" dir="ltr">
      <img src={bg} alt="" aria-hidden className="absolute inset-0 size-full object-cover object-[50%_70%]" />
      <div aria-hidden className="absolute inset-0 bg-[#041e24]/35" />

      <div className="absolute inset-0 flex flex-col gap-2 pb-[calc(var(--gs-bottom)+6px)] pl-[calc(var(--gs-left)+10px)] pr-[calc(var(--gs-right)+10px)] pt-[calc(var(--gs-top)+6px)]">
        <header className="flex shrink-0 items-center gap-2">
          <button type="button" data-uisfx="back" aria-label="ارجع للمدينة" onClick={onBack} className={cn(cream, "grid size-11 shrink-0 place-items-center")}>
            <ChevronLeft className="size-6" strokeWidth={3} />
          </button>
          <h1 dir="auto" className="min-w-0 truncate text-[calc(10.5px*var(--ts))] font-black text-white [paint-order:stroke_fill] [-webkit-text-stroke:3px_#172e5b]">
            {room.name}
          </h1>
          <div className="ml-auto flex items-center gap-2" dir="rtl">
            <CodeButton code={room.code} onSay={onSay} />
            <button
              type="button"
              aria-pressed={chat}
              aria-label="الشات"
              data-uisfx={chat ? "toggle-off" : "toggle-on"}
              onClick={() => setChat(!chat)}
              className={cn(chat ? gold : cream, "relative grid size-11 place-items-center")}
            >
              <MessageCircle className="size-5" strokeWidth={2.8} />
              {!chat && count > seen && <span className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#e0584a] px-1 text-[calc(6.4px*var(--ts))] font-black text-white">{count - seen}</span>}
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 gap-2">
          {/* who is here, then my voice */}
          <aside dir="rtl" className="flex w-[150px] shrink-0 flex-col rounded-[16px] border-2 border-[#172e5b] bg-[#0b2d3a]/90 p-2">
            <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-1 [scrollbar-width:none]">
              <Member art={avatarArt} name={myName} note="انتَ" muted={!mic} />
              {room.members.map((id) => {
                const f = FRIEND.get(id)!
                return <Member key={id} art={f.art} name={f.name} talking={sound && talking === id} />
              })}
              {room.coming.map((id) => {
                const f = FRIEND.get(id)!
                return <Member key={id} art={f.art} name={f.name} note={f.f ? "جاية…" : "جاي…"} faded />
              })}
              {FRIENDS.length > room.members.length + room.coming.length && (
                <li>
                  <button
                    type="button"
                    data-uisfx="open"
                    onClick={() => setSheet("invite")}
                    className="flex min-h-11 w-full items-center gap-2 rounded-[11px] text-[calc(7.6px*var(--ts))] font-black text-white transition-transform active:scale-95"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border-2 border-dashed border-white/50">
                      <UserPlus className="size-5" strokeWidth={2.6} />
                    </span>
                    ادعي صاحبك
                  </button>
                </li>
              )}
            </ul>
            <div dir="ltr" className="grid shrink-0 grid-cols-3 gap-1 pt-1.5">
              <Voice on={mic} label={mic ? "سكّر الميكرو" : "حلّ الميكرو"} onClick={() => setMic(!mic)}>
                {mic ? <Mic className="size-5" strokeWidth={2.6} /> : <MicOff className="size-5" strokeWidth={2.6} />}
              </Voice>
              <Voice on={sound} label={sound ? "سكّر الصوت" : "حلّ الصوت"} onClick={() => setSound(!sound)}>
                {sound ? <Headphones className="size-5" strokeWidth={2.6} /> : <HeadphoneOff className="size-5" strokeWidth={2.6} />}
              </Voice>
              <button type="button" aria-label="اخرج من الروم" title="اخرج من الروم" onClick={onLeave} className={cn(coral, "grid h-11 place-items-center")}>
                <LogOut className="size-5" strokeWidth={2.8} />
              </button>
            </div>
          </aside>

          {/* the shared document */}
          <main className="relative flex min-w-0 flex-1 flex-col">
            {doc ? (
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] border-2 border-[#172e5b] bg-[#d9d2c3]">
                <div className="flex shrink-0 items-center gap-1.5 border-b-2 border-[#172e5b] bg-[#fbf3e4] p-1">
                  <button type="button" data-uisfx="open" onClick={() => setSheet("docs")} className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-[10px] px-1.5 text-left transition-transform active:scale-[.98]">
                    <img src={doc.art} alt="" className="size-8 shrink-0 object-contain" />
                    <span dir="auto" className="min-w-0 flex-1 truncate text-[calc(7.6px*var(--ts))] font-black text-[#172e5b]">
                      {doc.title}
                    </span>
                    <span dir="rtl" className="shrink-0 text-[calc(7px*var(--ts))] font-black text-[#036b7a] underline underline-offset-4">
                      بدّل
                    </span>
                  </button>
                  {doc.pages.length > 1 && (
                    <div className="flex shrink-0 items-center">
                      <PageArrow label="الصفحة اللي قبل" off={room.page === 0} onClick={() => turn(-1)}>
                        <ChevronLeft className="size-5" strokeWidth={3} />
                      </PageArrow>
                      <span className="text-[calc(7.4px*var(--ts))] font-black tabular-nums text-[#172e5b]">
                        {room.page + 1} / {doc.pages.length}
                      </span>
                      <PageArrow label="الصفحة اللي بعد" off={room.page === doc.pages.length - 1} onClick={() => turn(1)}>
                        <ChevronRight className="size-5" strokeWidth={3} />
                      </PageArrow>
                    </div>
                  )}
                </div>
                <div className="relative min-h-0 flex-1">
                  <div ref={scroller} className="absolute inset-0 overflow-y-auto overscroll-contain py-2 pl-[60px] pr-2 [scrollbar-width:thin]">
                    <SharedPage
                      key={`${doc.id}:${room.page}`}
                      page={doc.pages[room.page]}
                      strokes={strokes}
                      pen={pen}
                      pointer={pointer}
                      onDraw={(pts) => act.draw({ by: "me", ink: pen ?? INKS[0], pts })}
                    />
                  </div>
                  {/* the tools: read (scroll), write, take back */}
                  <div className="absolute left-1.5 top-2 flex flex-col gap-1.5">
                    <Tool on={!pen} label="حرّك الورقة" onClick={() => setPen(null)}>
                      <Hand className="size-5" strokeWidth={2.6} />
                    </Tool>
                    <Tool on={!!pen} label="اكتب على الورقة" onClick={() => setPen(pen ?? INKS[0])}>
                      <Pencil className="size-5" strokeWidth={2.6} style={{ color: pen ?? undefined }} />
                    </Tool>
                    {pen && (
                      <>
                        <button
                          type="button"
                          data-uisfx="select"
                          aria-label="بدّل لون القلم"
                          title="بدّل لون القلم"
                          onClick={() => setPen(INKS[(INKS.indexOf(pen) + 1) % INKS.length])}
                          className={cn(cream, "grid size-11 place-items-center")}
                        >
                          <span className="size-6 rounded-full border-2 border-white shadow-[0_0_0_2px_#172e5b]" style={{ background: pen }} />
                        </button>
                        <button type="button" data-uisfx="back" aria-label="فسّخ آخر خطّ" title="فسّخ آخر خطّ" disabled={!strokes.some((s) => s.by === "me")} onClick={act.undo} className={cn(cream, "grid size-11 place-items-center")}>
                          <Undo2 className="size-5" strokeWidth={2.8} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div dir="rtl" className="m-auto flex flex-col items-center gap-2.5 rounded-[20px] border-2 border-[#172e5b] bg-[#fbf3e4] px-7 py-4 text-center">
                <img src={serieArt} alt="" className="size-20" />
                <p className="text-[calc(8.6px*var(--ts))] font-black text-[#172e5b]">حطّ ورقة في الوسط وابداو تخدمو</p>
                <button type="button" data-uisfx="open" onClick={() => setSheet("docs")} className={cn(gold, "h-12 px-6 text-[calc(8.6px*var(--ts))]")}>
                  اختار سيري ولا دوكيمون
                </button>
              </div>
            )}
          </main>

          {chat && <RoomChat messages={room.messages} typing={typing} onSay={onSay} />}
        </div>
      </div>

      {sheet === "invite" && <InviteSheet code={room.code} name={room.name} onSay={onSay} onClose={() => setSheet(null)} />}
      {sheet === "docs" && (
        <DocsSheet
          docs={docs}
          current={room.docId}
          onPick={(d) => {
            act.openDoc(d.id)
            setPen(null)
            setSheet(null)
          }}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------ the pieces */

function Member({ art, name, note, muted, talking, faded }: { art: string; name: string; note?: string; muted?: boolean; talking?: boolean; faded?: boolean }) {
  return (
    <li className={cn("flex items-center gap-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95", faded && "opacity-60")}>
      <img src={art} alt="" className={cn("size-10 shrink-0 rounded-[11px] object-cover", talking && "room-talking")} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-[calc(7.8px*var(--ts))] font-black text-white">{name}</span>
        {note && <span className="block text-[calc(6.4px*var(--ts))] font-bold text-white/70">{note}</span>}
        {talking && <span className="sr-only">يحكي</span>}
      </span>
      {muted && <MicOff aria-label="الميكرو مسكّر" className="size-4 shrink-0 text-[#ff8f7e]" strokeWidth={2.8} />}
    </li>
  )
}

function Voice({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} data-uisfx={on ? "toggle-off" : "toggle-on"} onClick={onClick} className={cn(on ? cream : "rounded-[12px] border-2 border-[#ff8f7e] bg-[#172e5b] text-[#ff8f7e] transition-transform active:scale-95", "grid h-11 place-items-center")}>
      {children}
    </button>
  )
}

function Tool({ on, label, onClick, children }: { on: boolean; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} aria-label={label} title={label} data-uisfx="select" onClick={onClick} className={cn(on ? gold : cream, "grid size-11 place-items-center")}>
      {children}
    </button>
  )
}

function PageArrow({ label, off, onClick, children }: { label: string; off: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} disabled={off} onClick={onClick} className="grid size-11 place-items-center text-[#172e5b] transition-transform active:scale-90 disabled:opacity-30">
      {children}
    </button>
  )
}

/** The room's code, always in view: a tap copies it. */
function CodeButton({ code, onSay, big }: { code: string; onSay: (t: string) => void; big?: boolean }) {
  const [ok, setOk] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      sfx("success")
      setOk(true)
      window.setTimeout(() => setOk(false), 1800)
    } catch {
      sfx("blocked")
      onSay(`ما نجّمناش ننسخوه. الكود: ${code}`)
    }
  }
  return (
    <button type="button" onClick={copy} aria-label={`انسخ الكود ${code}`} className={cn(cream, "flex items-center justify-center gap-2.5 px-3", big ? "h-14 w-full" : "h-11")}>
      {!big && <span className="text-[calc(7px*var(--ts))] font-bold text-[#586989]">الكود</span>}
      <bdi dir="ltr" className={cn("font-black tracking-[.18em]", big ? "text-[calc(14px*var(--ts))]" : "text-[calc(9px*var(--ts))]")}>
        {code}
      </bdi>
      {ok ? <Check className="size-5 text-[#4f8a10]" strokeWidth={3.5} /> : <Copy className="size-4" strokeWidth={2.8} />}
    </button>
  )
}

function RoomChat({ messages, typing, onSay }: { messages: RoomMessage[]; typing: string | null; onSay: (t: string) => void }) {
  const [text, setText] = useState("")
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = list.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, typing])

  const send = () => {
    const t = text.trim()
    if (!t) return
    // the town chat's rule: no links between students
    if (/https?:\/\/|www\.|\.(com|tn|net|org)\b/i.test(t)) {
      sfx("blocked")
      onSay("الروابط ممنوعة في الشات 🔒")
      return
    }
    sfx("send")
    useRoom.getState().say("me", t)
    setText("")
  }

  return (
    <section aria-label="شات الروم" className="flex w-[216px] shrink-0 flex-col overflow-hidden rounded-[16px] border-2 border-[#172e5b] bg-[#fbf3e4]">
      <div ref={list} role="log" className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-2 [scrollbar-width:thin]">
        {messages.map((m) => {
          if (m.by === "room")
            return (
              <p key={m.id} dir="rtl" className="py-0.5 text-center text-[calc(6.6px*var(--ts))] font-bold text-[#586989]">
                {m.text}
              </p>
            )
          const f = FRIEND.get(m.by)
          return (
            <div key={m.id} className={cn("flex items-end gap-1.5", f ? "justify-start" : "justify-end")}>
              {f && <img src={f.art} alt="" className="size-7 shrink-0 rounded-full" />}
              <div className={cn("max-w-[82%] rounded-[12px] border-2 px-2 py-1", f ? "rounded-bl-[4px] border-[#172e5b]/15 bg-white text-[#172e5b]" : "rounded-br-[4px] border-[#172e5b] bg-[#036b7a] text-white")}>
                {f && (
                  <p dir="rtl" className="text-right text-[calc(6.4px*var(--ts))] font-black" style={{ color: f.ink }}>
                    {f.name}
                  </p>
                )}
                <p dir="auto" className="break-words text-right text-[calc(7.4px*var(--ts))] font-bold leading-snug">
                  {m.text}
                </p>
              </div>
            </div>
          )
        })}
        {typing && (
          <div className="flex items-end gap-1.5">
            <img src={FRIEND.get(typing)!.art} alt="" className="size-7 rounded-full" />
            <span aria-label="يكتب" className="room-dots rounded-[12px] rounded-bl-[4px] border-2 border-[#172e5b]/15 bg-white px-2.5 py-1.5 text-[#586989]">
              <i />
              <i />
              <i />
            </span>
          </div>
        )}
      </div>
      <form
        dir="rtl"
        className="flex shrink-0 gap-1.5 border-t-2 border-[#172e5b]/10 p-1.5"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <input
          dir={text ? "auto" : "rtl"}
          aria-label="رسالة"
          value={text}
          maxLength={240}
          onChange={(e) => setText(e.target.value)}
          placeholder="اكتب رسالة…"
          className="h-11 min-w-0 flex-1 rounded-[10px] border-2 border-[#172e5b]/25 bg-white px-2.5 text-[calc(7.6px*var(--ts))] font-bold text-[#172e5b] outline-none placeholder:text-[#586989] focus:border-[#0491a5]"
        />
        <button type="submit" aria-label="ابعث" disabled={!text.trim()} className={cn(gold, "grid size-11 shrink-0 place-items-center")}>
          <SendHorizontal className="size-5 -scale-x-100" strokeWidth={3} />
        </button>
      </form>
    </section>
  )
}

function Sheet({ title, wide, onClose, children }: { title: string; wide?: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <div dir="rtl" className="absolute inset-0 z-10 grid grid-rows-[minmax(0,1fr)] place-items-center px-[calc(var(--gs-left)+12px)] pb-[calc(var(--gs-bottom)+6px)] pt-[calc(var(--gs-top)+6px)]">
      <button type="button" data-uisfx="close" aria-label="سكّر" onClick={onClose} className="absolute inset-0 cursor-default bg-[#041e24]/60 motion-safe:animate-in motion-safe:fade-in-0" />
      <section role="dialog" aria-modal aria-label={title} className={cn("relative flex max-h-full w-full flex-col rounded-[20px] border-2 border-[#172e5b] bg-[#fbf3e4] p-3 motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:fade-in-0 motion-safe:duration-200", wide ? "max-w-[660px]" : "max-w-[560px]")}>
        <div dir="ltr" className="flex shrink-0 items-center justify-between pb-2 pl-1">
          <h2 dir="rtl" className="text-[calc(10px*var(--ts))] font-black text-[#172e5b]">
            {title}
          </h2>
          <button type="button" data-uisfx="close" aria-label="سكّر" onClick={onClose} className={cn(coral, "grid size-11 place-items-center")}>
            <X className="size-5" strokeWidth={3.5} />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}

/** The code to send, and friends to call in one tap. */
function InviteSheet({ code, name, onSay, onClose }: { code: string; name: string; onSay: (t: string) => void; onClose: () => void }) {
  const members = useRoom((s) => s.room?.members)
  const coming = useRoom((s) => s.room?.coming)
  const text = `أيّا نقراو مع بعضنا في « ${name} » على أكاديمية وائل. الكود: ${code}`
  return (
    <Sheet title="ادعي صاحبك" onClose={onClose}>
      <div className="grid min-h-0 grid-cols-[200px_1fr] gap-3 overflow-y-auto">
        <div className="flex flex-col items-center gap-2">
          <img src={joinArt} alt="" className="size-[72px]" />
          <p className="text-[calc(7.4px*var(--ts))] font-bold text-[#586989]">ابعث الكود هذا لصاحبك</p>
          <CodeButton big code={code} onSay={onSay} />
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" data-uisfx="send" className={cn(lime, "grid h-12 w-full place-items-center text-[calc(8.4px*var(--ts))]")}>
            ابعثو في واتساب
          </a>
        </div>
        <ul className="space-y-1.5">
          {FRIENDS.map((f) => {
            const state = members?.includes(f.id) ? "معاك" : coming?.includes(f.id) ? (f.f ? "جاية…" : "جاي…") : null
            return (
              <li key={f.id} className="flex items-center gap-2.5 rounded-[12px] border-2 border-[#172e5b]/15 bg-white p-1.5">
                <img src={f.art} alt="" className="size-10 rounded-[10px]" />
                <span className="flex-1 text-[calc(8.4px*var(--ts))] font-black text-[#172e5b]">{f.name}</span>
                {state ? (
                  <span className="px-3 text-[calc(7.6px*var(--ts))] font-black text-[#036b7a]">{state}</span>
                ) : (
                  <button type="button" data-uisfx="send" onClick={() => useRoom.getState().invite(f.id)} className={cn(gold, "h-11 px-4 text-[calc(7.8px*var(--ts))]")}>
                    ابعثلو
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </Sheet>
  )
}

/** What goes in the middle: a photo from the phone, a série, a correction, a Wael book. */
function DocsSheet({ docs, current, onPick, onClose }: { docs: RoomDoc[]; current: string | null; onPick: (d: RoomDoc) => void; onClose: () => void }) {
  return (
    <Sheet title="شنوّة تحبّو تقراو؟" wide onClose={onClose}>
      <ul className="grid min-h-0 grid-cols-3 gap-2 overflow-y-auto overscroll-contain p-0.5 [scrollbar-width:thin]">
        <li>
          <label className="flex h-full min-h-[116px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border-2 border-dashed border-[#0491a5] bg-white/60 p-2 text-center text-[calc(7.8px*var(--ts))] font-black text-[#036b7a] transition-transform focus-within:outline-[3px] focus-within:outline-[#0491a5] active:scale-[.97]">
            <ImagePlus className="size-9" strokeWidth={2.2} />
            تصويرة من تليفونك
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])]
                if (!files.length) return
                sfx("success")
                const d: RoomDoc = { id: crypto.randomUUID(), title: files[0].name.replace(/\.\w+$/, ""), kind: "من تليفونك", art: serieArt, pages: files.map((f) => ({ src: URL.createObjectURL(f) })) }
                useRoom.getState().addOwn(d)
                onPick(d)
              }}
            />
          </label>
        </li>
        {docs.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              data-uisfx="select"
              aria-current={d.id === current}
              onClick={() => onPick(d)}
              className={cn("flex h-full min-h-[116px] w-full flex-col items-center gap-1 rounded-[14px] border-2 bg-white p-2 text-center transition-transform active:scale-[.97]", d.id === current ? "border-[#0491a5]" : "border-[#172e5b]/15")}
            >
              <img src={d.art} alt="" className="size-14 object-contain" />
              <span dir="auto" className="line-clamp-2 w-full !text-center text-[calc(7.2px*var(--ts))] font-black leading-snug text-[#172e5b]">
                {d.title}
              </span>
              <span className="text-[calc(6.4px*var(--ts))] font-bold text-[#586989]">{d.kind}</span>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
