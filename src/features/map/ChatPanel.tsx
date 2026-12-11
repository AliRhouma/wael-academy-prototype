import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { ChevronLeft, SendHorizontal, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useData } from "@/stores/useData"
import { useAuth } from "@/stores/useAuth"
import type { Teacher, TownChatPost } from "@/data/types"
import waelPeek from "@/assets/characters/web/wael_peek.webp"
import chatIcon from "@/assets/hud/chat.webp"
import groupsIcon from "@/assets/hud/groups.webp"
import profsIcon from "@/assets/hud/profs.webp"
import { TabButton } from "./StudyPanel"

/**
 * « الشات » — the game town's chat. It slides in from the left over the town like a city-builder's clan chat
 * (the town stays in view on the right; a tap there closes it). Three tabs, plain text messages only:
 *
 *  - « الإدارة »: the student's thread with the academy's administration;
 *  - « المجموعات »: the student's study groups (« Technique classique »…) — tap a card to open its thread;
 *  - « الأساتذة »: one thread per teacher — tap a card to open it.
 *
 * Links are refused in messages. Data lives in the store (`townChatPosts`, `townChatGroups`, `teachers`).
 * Flat like the rest of the game HUD (no bottom lip). Light-theme literals on painted art: navy #172e5b,
 * cream #fbf3e4, deep teal #0b2d3a, teal #0491a5, gold #ffe27a → #f5b301.
 */
type Tab = "admin" | "groups" | "profs"
type Thread = { channel: string; title: string }

const goldBtn =
  "rounded-[10px] border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] shadow-[inset_0_3px_0_rgb(255_255_255/.6)] transition-transform active:scale-95 disabled:opacity-50"

const profName = (t: Teacher) => `${t.civility === "f" ? "مدام" : "مسيو"} ${t.name.split(" ")[0]}`

export function ChatPanel({ onSay, onClose }: { onSay: (text: string) => void; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("admin")
  const [thread, setThread] = useState<Thread | null>(null)
  const groups = useData((s) => s.townChatGroups)
  const teachers = useData((s) => s.teachers)
  const posts = useData((s) => s.townChatPosts)
  const markRead = useData((s) => s.markTownChatGroupRead)

  // the newest message of each thread, for the cards
  const last = useMemo(() => {
    const m = new Map<string, TownChatPost>()
    for (const p of posts) {
      const prev = m.get(p.channel)
      if (!prev || prev.at < p.at) m.set(p.channel, p)
    }
    return m
  }, [posts])

  const pick = (t: Tab) => {
    if (t === tab && !thread) return
    sfx("toggle-on")
    setTab(t)
    setThread(null)
  }
  const open = (t: Thread) => {
    sfx("open")
    setThread(t)
  }

  return (
    <div className="absolute inset-0 z-50" dir="ltr">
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
        aria-label="الشات"
        className="absolute inset-y-0 left-0 flex min-w-[360px] flex-col bg-[#0b2d3a] pb-[calc(var(--gs-bottom)+8px)] pt-[calc(var(--gs-top)+6px)] shadow-[8px_0_24px_rgb(0_0_0/.3)] motion-safe:animate-in motion-safe:slide-in-from-left-8 motion-safe:fade-in-0 motion-safe:duration-200"
        style={{ paddingLeft: "calc(var(--gs-left) + 10px)", paddingRight: 10, width: "min(54%, 470px)" }}
      >
        {/* tabs from the LEFT edge, ✕ top RIGHT (fixed corners in every language) */}
        <div dir="ltr" className="flex items-end gap-1.5" role="tablist">
          <TabButton on={tab === "admin"} icon={chatIcon} label="الإدارة" onClick={() => pick("admin")} />
          <TabButton on={tab === "groups"} icon={groupsIcon} label="المجموعات" onClick={() => pick("groups")} />
          <TabButton on={tab === "profs"} icon={profsIcon} label="الأساتذة" onClick={() => pick("profs")} />
          <button
            type="button"
            onClick={onClose}
            data-uisfx="close"
            aria-label="سكّر"
            className="ml-auto mb-1.5 grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-[#fbf3e4] text-[#172e5b] transition-transform active:scale-95"
          >
            <X className="size-5" strokeWidth={3} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] rounded-tl-none border-2 border-[#172e5b] bg-[#fbf3e4]">
          {tab === "admin" && <Feed key="admin" channel="admin" onSay={onSay} />}

          {tab !== "admin" && thread && (
            <>
              {/* the open thread: the way back at the top LEFT, its name beside it */}
              <div dir="ltr" className="flex items-center gap-2 border-b-2 border-[#172e5b]/10 px-2 py-1.5">
                <button
                  type="button"
                  data-uisfx="back"
                  aria-label="رجوع"
                  onClick={() => setThread(null)}
                  className="grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-white text-[#172e5b] transition-transform active:scale-95"
                >
                  <ChevronLeft className="size-5" strokeWidth={3} />
                </button>
                {/* the name right after the way back, on the LEFT */}
                <p dir="auto" className="min-w-0 flex-1 truncate text-left text-[calc(8.6px*var(--ts))] font-black text-[#172e5b]">
                  {thread.title}
                </p>
              </div>
              <Feed key={thread.channel} channel={thread.channel} onSay={onSay} />
            </>
          )}

          {tab === "groups" && !thread && (
            <CardList empty="مازلت ما دخلت لحتّى مجموعة.">
              {groups.map((g) => (
                <ThreadCard
                  key={g.id}
                  art={<img src={groupsIcon} alt="" aria-hidden className="size-10 object-contain" />}
                  title={g.name}
                  last={last.get(g.id)}
                  unread={g.unread}
                  onClick={() => {
                    if (g.unread) markRead(g.id)
                    open({ channel: g.id, title: g.name })
                  }}
                />
              ))}
            </CardList>
          )}

          {tab === "profs" && !thread && (
            <CardList empty="مازال ما عندك حتّى أستاذ.">
              {teachers.map((t) => (
                <ThreadCard
                  key={t.id}
                  art={<Initial name={t.name} color="#f5b301" />}
                  title={profName(t)}
                  meta={t.subject}
                  onClick={() => open({ channel: `prof:${t.id}`, title: profName(t) })}
                />
              ))}
            </CardList>
          )}
        </div>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------- the lists */

function CardList({ empty, children }: { empty: string; children: ReactNode[] }) {
  return (
    <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain p-2.5">
      {children.length ? (
        children
      ) : (
        <li className="grid h-full place-items-center text-center text-[calc(8px*var(--ts))] font-bold text-[#586989]">{empty}</li>
      )}
    </ul>
  )
}

/**
 * A whole-card button: art, the name and, for a group, the last message with its time (« 14:05 » today,
 * « البارح », else the date) — unread like a messaging app: the time and the last line in bold teal, a count
 * in a round badge.
 */
function ThreadCard({ art, title, meta, last, unread = 0, onClick }: { art: ReactNode; title: string; meta?: ReactNode; last?: TownChatPost; unread?: number; onClick: () => void }) {
  const fresh = unread > 0
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-2.5 rounded-[14px] border-2 border-[#172e5b]/15 bg-white p-2 text-start transition-[transform,border-color] hover:border-[#0491a5] active:scale-[.98]"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-[10px] bg-[linear-gradient(#cfeef5,#f3fbf0)]">{art}</span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <span dir="auto" className="min-w-0 flex-1 truncate text-right text-[calc(8.4px*var(--ts))] font-black text-[#172e5b]">
              {title}
            </span>
            {last && (
              <span className={cn("shrink-0 text-[calc(6.6px*var(--ts))] tabular-nums", fresh ? "font-black text-[#0491a5]" : "font-bold text-[#586989]/80")}>{when(last.at)}</span>
            )}
          </span>
          {(meta || last) && (
            <span className="flex items-center gap-1.5 text-[calc(7px*var(--ts))] text-[#586989]">
              {meta && <span className="shrink-0 font-bold">{meta}</span>}
              {last && (
                <span dir="auto" className={cn("min-w-0 flex-1 truncate text-right", fresh ? "font-black text-[#172e5b]" : "font-bold")}>
                  {last.authorId === "me" ? "انتَ: " : `${last.authorName}: `}
                  {last.text}
                </span>
              )}
              {fresh && (
                <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-[#0491a5] px-1.5 text-[calc(6.4px*var(--ts))] font-black text-white tabular-nums">{unread}</span>
              )}
            </span>
          )}
        </span>
      </button>
    </li>
  )
}

/* -------------------------------------------------------------- a thread */

function Feed({ channel, onSay }: { channel: string; onSay: (text: string) => void }) {
  const all = useData((s) => s.townChatPosts)
  const add = useData((s) => s.addTownChatPost)
  const user = useAuth((s) => s.currentUser)
  const myName = user?.name?.split(" ")[0] ?? "أنا"
  const posts = useMemo(() => all.filter((p) => p.channel === channel).sort((a, z) => a.at.localeCompare(z.at)), [all, channel])
  const [text, setText] = useState("")
  const scroller = useRef<HTMLDivElement>(null)

  // the newest message in view — on open and after each new one
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTop = el.scrollHeight
  }, [posts.length])

  const send = () => {
    const t = text.trim()
    if (!t) return
    if (/https?:\/\/|www\.|\.(com|tn|net|org)\b/i.test(t)) {
      sfx("blocked")
      onSay("الروابط ممنوعة في الشات 🔒")
      return
    }
    sfx("send")
    add({ channel, authorId: "me", authorName: myName, authorRole: "student", text: t })
    setText("")
  }

  return (
    <>
      <div ref={scroller} className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain p-2.5 [scrollbar-width:thin]">
        {posts.length === 0 && (
          <div className="grid h-full place-items-center text-center text-[calc(8px*var(--ts))] font-bold text-[#586989]">
            <p>
              مازال حتّى رسالة هنا.
              <br />
              ابدا انتَ وقول « عسلامة » 👋
            </p>
          </div>
        )}
        {posts.map((p) => (
          <Message key={p.id} p={p} showName={channel.startsWith("tg-")} />
        ))}
      </div>

      <div className="flex items-center gap-1.5 border-t-2 border-[#172e5b]/10 bg-white/60 p-2">
        <input
          dir="auto"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) send()
          }}
          placeholder="اكتب رسالة…"
          maxLength={240}
          className="h-11 min-w-0 flex-1 rounded-[10px] border-2 border-[#172e5b]/25 bg-white px-3 text-[calc(8px*var(--ts))] font-bold text-[#172e5b] outline-none placeholder:text-[#586989]/70 focus:border-[#0491a5]"
        />
        <button type="button" data-uisfx="send" aria-label="ابعث" onClick={send} disabled={!text.trim()} className={cn(goldBtn, "grid size-11 shrink-0 place-items-center")}>
          <SendHorizontal className="size-5 -scale-x-100 text-[#172e5b]" strokeWidth={3} />
        </button>
      </div>
    </>
  )
}

// a thread's last time, as a messaging app: the clock today, « البارح » yesterday, else the date
const when = (iso: string) => {
  const d = new Date(iso)
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((day(new Date()) - day(d)) / 86_400_000)
  if (diff <= 0) return clock(iso)
  if (diff === 1) return "البارح"
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })
}

// a classmate's colour, picked from the brand's (teal, lime-deep, gold-deep, coral, navy-blue)
const TINTS = ["#0491a5", "#6a9a0c", "#c98a00", "#e0584a", "#3b5fa8"]
const tintOf = (id: string) => TINTS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length]

function Initial({ name, color }: { name: string; color: string }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-[#172e5b] text-[calc(8.4px*var(--ts))] font-black text-white" style={{ background: color }}>
      {name.replace(/^(مسيو|مدام)\s*/, "").slice(0, 1)}
    </span>
  )
}

// the message's clock time, as a messaging app (« 14:05 »)
const clock = (iso: string) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })

/**
 * One message, as in every messaging app: mine on the RIGHT (teal), the others on the LEFT (white, their avatar
 * beside, their name over it in a group); the time sits inside the bubble at its bottom LEFT, small, like WhatsApp.
 */
function Message({ p, showName }: { p: TownChatPost; showName: boolean }) {
  const mine = p.authorId === "me"
  return (
    <article dir="ltr" className={cn("flex items-end gap-2", mine ? "justify-end" : "justify-start")}>
      {!mine &&
        (p.authorRole === "admin" ? (
          <span className="size-9 shrink-0 overflow-hidden rounded-full border-2 border-[#172e5b] bg-[#cfeef5]">
            <img src={waelPeek} alt="" aria-hidden className="size-full scale-150 object-cover object-top" />
          </span>
        ) : (
          <Initial name={p.authorName} color={p.authorRole === "teacher" ? "#f5b301" : tintOf(p.authorId)} />
        ))}
      <div
        className={cn(
          "min-w-[84px] max-w-[80%] rounded-[14px] border-2 px-3 pb-1 pt-2",
          mine ? "rounded-br-[4px] border-[#172e5b] bg-[#0491a5] text-white" : "rounded-bl-[4px] border-[#172e5b]/15 bg-white text-[#172e5b]",
        )}
      >
        {!mine && showName && (
          <p dir="rtl" className="mb-0.5 text-right text-[calc(7px*var(--ts))] font-black" style={{ color: p.authorRole === "teacher" ? "#c98a00" : tintOf(p.authorId) }}>
            {p.authorName}
          </p>
        )}
        <p dir="auto" className="whitespace-pre-wrap break-words text-right text-[calc(8px*var(--ts))] font-bold leading-relaxed">
          {p.text}
        </p>
        <p className={cn("mt-0.5 text-left text-[calc(6.4px*var(--ts))] font-bold tabular-nums", mine ? "text-white/75" : "text-[#586989]/80")}>{clock(p.at)}</p>
      </div>
    </article>
  )
}
