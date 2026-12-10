import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { ChevronLeft, Lock, SendHorizontal, SmilePlus, Users, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useData } from "@/stores/useData"
import { useAuth } from "@/stores/useAuth"
import type { TownChatGroup, TownChatPost } from "@/data/types"
import { TowerCrop, towerArt } from "@/features/mobilegame/onboarding/art3d"
import waelPeek from "@/assets/characters/web/wael_peek.webp"
import chatIcon from "@/assets/hud/chat.webp"
import groupsIcon from "@/assets/hud/groups.webp"
import squareIcon from "@/assets/hud/square.webp"
import helpIcon from "@/assets/hud/help.webp"
import duelIcon from "@/assets/hud/duel.webp"
import starIcon from "@/assets/hud/star.webp"
import { TabButton } from "./StudyPanel"
import { towerInfo } from "./townLayout"

/**
 * « الشات » — the game town's chat, after a city-builder's clan chat (Clash of Clans: the clan chat slides in
 * from the left over the village, the village stays in view; since June 2026 a « Social » space adds Groups and
 * a Town Square where only official accounts post and everyone else reacts):
 *
 *  - « القسم » (the clan): the student's class — messages, @mentions, emoji reactions, and the clan chat's
 *    special cards: a help request classmates fill (« عاون », like donating troops: a chunky bar of helpers),
 *    a friendly duel (« قبول ») and system lines (a tower upgraded, someone joined);
 *  - « المجموعات »: study groups by subject — join a public one, ask for an invite-only one, open a joined one
 *    (its own feed, the same composer);
 *  - « الساحة » (town square): only وائل and the teachers post; students react.
 *
 * Safety, as the reference: links are refused, the square is read-only, and a help request at a time.
 * Data lives in the store (`townChatPosts`, `townChatGroups`); no real chat engine — a help request gets one
 * scripted classmate's help a moment later so the card can be seen filling.
 *
 * Flat like the rest of the game HUD (no bottom lip). Light-theme literals on painted art: navy #172e5b,
 * cream #fbf3e4, deep teal #0b2d3a, teal #0491a5, gold #ffe27a → #f5b301, lime #b6e23a.
 */
type Tab = "class" | "groups" | "square"

const EMOJIS = ["👍", "❤️", "😂", "🔥", "😮", "👏"]
const SUBJECTS = ["maths", "physique", "svt", "arabe", "francais", "anglais", "philo", "informatique"]
const goldBtn =
  "rounded-[10px] border-2 border-[#172e5b] bg-[linear-gradient(#ffe27a,#f5b301_60%)] font-black text-white shadow-[inset_0_3px_0_rgb(255_255_255/.6)] transition-transform [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill] active:scale-95 disabled:opacity-50"
const limeBtn =
  "rounded-[10px] border-2 border-[#172e5b] bg-[linear-gradient(#d4f36b,#8cc614_65%)] font-black text-white shadow-[inset_0_3px_0_rgb(255_255_255/.55)] transition-transform [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill] active:scale-95"
// #d4f36b → #8cc614 — the brand lime, lit then deepened, as the game's other lime buttons

export function ChatPanel({ level, onSay, onClose }: { level: number; onSay: (text: string) => void; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("class")
  const [groupId, setGroupId] = useState<string | null>(null)
  const groups = useData((s) => s.townChatGroups)
  const updateGroup = useData((s) => s.updateTownChatGroup)
  const group = groups.find((g) => g.id === groupId) ?? null

  const pick = (t: Tab) => {
    if (t === tab && !groupId) return
    sfx("toggle-on")
    setTab(t)
    setGroupId(null)
  }

  const channel = tab === "class" ? "class" : tab === "square" ? "square" : group?.id ?? null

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
          <TabButton on={tab === "class"} icon={chatIcon} label="القسم" onClick={() => pick("class")} />
          <TabButton on={tab === "groups"} icon={groupsIcon} label="المجموعات" onClick={() => pick("groups")} />
          <TabButton on={tab === "square"} icon={squareIcon} label="الساحة" onClick={() => pick("square")} />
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
          {tab === "groups" && !group && (
            <GroupList
              groups={groups}
              onOpen={(g) => {
                sfx("open")
                setGroupId(g.id)
              }}
              onJoin={(g) => {
                sfx("success")
                updateGroup(g.id, { joined: true, members: g.members + 1 })
                onSay(`دخلت لـ « ${g.name} »`)
              }}
              onAsk={(g) => {
                sfx("send")
                onSay(`بعثنا طلبك لـ « ${g.name} » — يستنّى موافقة المسؤول`)
              }}
            />
          )}
          {group && (
            // a joined group: its name, the way back at the top LEFT
            <div dir="ltr" className="flex items-center gap-2 border-b-2 border-[#172e5b]/10 px-2 py-1.5">
              <button
                type="button"
                data-uisfx="back"
                aria-label="رجوع"
                onClick={() => setGroupId(null)}
                className="grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-white text-[#172e5b] transition-transform active:scale-95"
              >
                <ChevronLeft className="size-5" strokeWidth={3} />
              </button>
              <p dir="rtl" className="min-w-0 flex-1 truncate text-end text-[calc(8.6px*var(--ts))] font-black text-[#172e5b]">
                {group.name}
              </p>
              <span className="flex shrink-0 items-center gap-1 text-[calc(7px*var(--ts))] font-bold text-[#586989]">
                <Users className="size-3.5" /> {group.members}
              </span>
            </div>
          )}
          {channel && <Feed key={channel} channel={channel} level={level} onSay={onSay} />}
        </div>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------ feed */

function Feed({ channel, level, onSay }: { channel: string; level: number; onSay: (text: string) => void }) {
  const all = useData((s) => s.townChatPosts)
  const add = useData((s) => s.addTownChatPost)
  const update = useData((s) => s.updateTownChatPost)
  const user = useAuth((s) => s.currentUser)
  const myName = user?.name?.split(" ")[0] ?? "أنا"
  const posts = useMemo(() => all.filter((p) => p.channel === channel), [all, channel])
  const readOnly = channel === "square"

  const [text, setText] = useState("")
  const [asking, setAsking] = useState(false)
  const [subject, setSubject] = useState("maths")
  const [pickerFor, setPickerFor] = useState<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)

  // the newest message in view — on open and after each new one
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTop = el.scrollHeight
  }, [posts.length])

  const openRequest = posts.find((p) => p.kind === "help" && p.authorId === "me" && (p.helpers ?? 0) < (p.helpGoal ?? 3))

  const send = () => {
    const t = text.trim()
    if (!t) return
    if (/https?:\/\/|www\.|\.(com|tn|net|org)\b/i.test(t)) {
      sfx("blocked")
      onSay("الروابط ممنوعة في الشات 🔒")
      return
    }
    sfx("send")
    const base = { channel, authorId: "me", authorName: myName, authorRole: "student" as const, authorLevel: level, text: t, reactions: {} }
    if (asking) {
      const p = add({ ...base, kind: "help", subject, helpers: 0, helpGoal: 3 })
      setAsking(false)
      // a classmate answers a moment later — the card fills (scripted, no engine)
      window.setTimeout(() => {
        update(p.id, { helpers: 1 })
        sfx("receive")
      }, 2500)
    } else {
      add({ ...base, kind: "text" })
    }
    setText("")
  }

  const react = (p: TownChatPost, e: string) => {
    const r = { ...p.reactions }
    if (p.myReaction) {
      r[p.myReaction] = (r[p.myReaction] ?? 1) - 1
      if (r[p.myReaction] <= 0) delete r[p.myReaction]
    }
    const next = p.myReaction === e ? undefined : e
    if (next) r[next] = (r[next] ?? 0) + 1
    update(p.id, { reactions: r, myReaction: next })
    setPickerFor(null)
  }

  const help = (p: TownChatPost) => {
    update(p.id, { helpers: (p.helpers ?? 0) + 1, helpedByMe: true })
    sfx("reward")
    onSay("+5 عملات على المعاونة 🪙 — اكتبلو الشرح متاعك")
    setText(`@${p.authorName} `)
    input.current?.focus()
  }

  return (
    <>
      <div ref={scroller} className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain p-2.5 [scrollbar-width:thin]">
        {readOnly && (
          <p className="flex items-center justify-center gap-1.5 rounded-[10px] bg-[#172e5b]/5 px-3 py-1.5 text-center text-[calc(7px*var(--ts))] font-bold text-[#586989]">
            <Lock className="size-3.5 shrink-0" /> كان وائل والأساتذة ينجمو يكتبو هنا — تفاعل بالإيموجي
          </p>
        )}
        {posts.length === 0 && (
          <div className="grid h-full place-items-center text-center text-[calc(8px*var(--ts))] font-bold text-[#586989]">
            <p>
              مازال حتّى رسالة هنا.
              <br />
              ابدا انتَ وقول « عسلامة » 👋
            </p>
          </div>
        )}
        {posts.map((p) =>
          p.kind === "event" ? (
            <EventLine key={p.id} p={p} />
          ) : (
            <Message key={p.id} p={p}>
              {p.kind === "help" && <HelpCard p={p} onHelp={() => help(p)} />}
              {p.kind === "duel" && (
                <DuelCard
                  p={p}
                  onAccept={() => {
                    update(p.id, { accepted: true })
                    sfx("start")
                    onSay("قبلت التحدّي! الأسئلة — قريباً")
                  }}
                />
              )}
              <Reactions p={p} open={pickerFor === p.id} onToggle={() => setPickerFor(pickerFor === p.id ? null : p.id)} onReact={(e) => react(p, e)} />
            </Message>
          ),
        )}
      </div>

      {!readOnly && (
        <div className="border-t-2 border-[#172e5b]/10 bg-white/60 p-2">
          {asking && (
            // a help request: the subject first, then the question in the field
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
              {SUBJECTS.map((k) => (
                <button
                  key={k}
                  type="button"
                  data-uisfx="select"
                  onClick={() => setSubject(k)}
                  className={cn(
                    "flex h-9 shrink-0 items-center gap-1 rounded-full border-2 px-2.5 text-[calc(7px*var(--ts))] font-black transition-colors",
                    subject === k ? "border-[#172e5b] bg-[#0491a5] text-white" : "border-[#172e5b]/20 bg-white text-[#172e5b]",
                  )}
                >
                  <TowerCrop src={towerArt(k)} className="h-6 w-5" />
                  {towerInfo(k).ar}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="اطلب معاونة"
              aria-pressed={asking}
              onClick={() => {
                if (openRequest && !asking) {
                  sfx("blocked")
                  onSay("عندك طلب معاونة مفتوح — استنّى زملاءك")
                  return
                }
                sfx(asking ? "toggle-off" : "toggle-on")
                setAsking(!asking)
                input.current?.focus()
              }}
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] transition-transform active:scale-95",
                asking ? "bg-[#0491a5]" : "bg-white",
                openRequest && !asking && "opacity-50",
              )}
            >
              <img src={helpIcon} alt="" aria-hidden className="size-8 object-contain" />
            </button>
            <input
              ref={input}
              dir="auto"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) send()
              }}
              placeholder={asking ? `شنوّة سؤالك في ${towerInfo(subject).ar}؟` : "اكتب رسالة…"}
              maxLength={240}
              className="h-11 min-w-0 flex-1 rounded-[10px] border-2 border-[#172e5b]/25 bg-white px-3 text-[calc(8px*var(--ts))] font-bold text-[#172e5b] outline-none placeholder:text-[#586989]/70 focus:border-[#0491a5]"
            />
            <button type="button" data-uisfx="send" aria-label="ابعث" onClick={send} disabled={!text.trim()} className={cn(goldBtn, "grid size-11 shrink-0 place-items-center")}>
              <SendHorizontal className="size-5 -scale-x-100 text-[#172e5b]" strokeWidth={3} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}

/* -------------------------------------------------------------- messages */

const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000))
  if (m < 1) return "توّا"
  if (m < 60) return `قبل ${m} دق`
  if (m < 1440) return `قبل ${Math.round(m / 60)} س`
  return `قبل ${Math.round(m / 1440)} ي`
}

// a classmate's colour, picked from the brand's (teal, lime-deep, gold-deep, coral, navy-blue)
const TINTS = ["#0491a5", "#6a9a0c", "#c98a00", "#e0584a", "#3b5fa8"]
const tintOf = (id: string) => TINTS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % TINTS.length]

function Avatar({ p }: { p: TownChatPost }) {
  if (p.authorRole === "wael")
    return (
      <span className="size-9 shrink-0 overflow-hidden rounded-full border-2 border-[#172e5b] bg-[#cfeef5]">
        <img src={waelPeek} alt="" aria-hidden className="size-full scale-150 object-cover object-top" />
      </span>
    )
  return (
    <span
      className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-[#172e5b] text-[calc(8.4px*var(--ts))] font-black text-white"
      style={{ background: p.authorRole === "teacher" ? "#f5b301" : tintOf(p.authorId) }}
    >
      {p.authorName.replace(/^(الأستاذة?|ال)\s*/, "").slice(0, 1)}
    </span>
  )
}

function Message({ p, children }: { p: TownChatPost; children?: ReactNode }) {
  const mine = p.authorId === "me"
  return (
    <article className={cn("flex items-start gap-2", mine && "flex-row-reverse")}>
      {!mine && <Avatar p={p} />}
      <div className={cn("min-w-0 max-w-[85%]", mine && "flex flex-col items-end")}>
        <p className={cn("mb-0.5 flex items-center gap-1.5 text-[calc(7px*var(--ts))] font-black", mine && "flex-row-reverse")}>
          {p.authorRole !== "wael" && <span className="text-[#172e5b]">{mine ? "انتَ" : p.authorName}</span>}
          {p.authorRole === "teacher" && <Badge className="bg-[#f5b301]">أستاذ</Badge>}
          {p.authorRole === "wael" && <Badge className="bg-[#0491a5]">وائل ✓</Badge>}
          {p.authorRole === "student" && p.authorLevel != null && (
            <span className="flex items-center gap-0.5 text-[#586989]">
              <img src={starIcon} alt="" aria-hidden className="size-3.5" />
              {p.authorLevel}
            </span>
          )}
          <span className="font-bold text-[#586989]/80">{ago(p.at)}</span>
        </p>
        {p.kind === "text" && (
          <p
            dir="auto"
            className={cn(
              "whitespace-pre-wrap break-words rounded-[14px] border-2 px-3 py-2 text-[calc(8px*var(--ts))] font-bold leading-relaxed",
              mine ? "rounded-se-[4px] border-[#172e5b] bg-[#0491a5] text-white" : "rounded-ss-[4px] border-[#172e5b]/15 bg-white text-[#172e5b]",
            )}
          >
            <Mentions text={p.text} mine={mine} />
          </p>
        )}
        {children}
      </div>
    </article>
  )
}

function Badge({ className, children }: { className: string; children: ReactNode }) {
  return <span className={cn("rounded-full px-1.5 py-px text-[calc(6px*var(--ts))] text-white", className)}>{children}</span>
}

function Mentions({ text, mine }: { text: string; mine: boolean }) {
  return (
    <>
      {text.split(/(@\S+)/).map((part, i) =>
        part.startsWith("@") ? (
          <span key={i} className={cn("font-black", mine ? "text-[#ffe27a]" : "text-[#0491a5]")}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

function EventLine({ p }: { p: TownChatPost }) {
  return (
    <div className="mx-auto flex w-fit max-w-full items-center gap-1.5 rounded-full bg-[#172e5b]/[.06] py-1 pe-3 ps-1.5 text-[calc(7px*var(--ts))] font-bold text-[#586989]">
      {p.subject ? <TowerCrop src={towerArt(p.subject)} className="h-6 w-5 shrink-0" /> : <span aria-hidden>✨</span>}
      <span className="truncate">{p.text}</span>
      <span className="shrink-0 opacity-70">· {ago(p.at)}</span>
    </div>
  )
}

/** The clan chat's troop request, for study: a question classmates fill, a chunky bar of helpers. */
function HelpCard({ p, onHelp }: { p: TownChatPost; onHelp: () => void }) {
  const mine = p.authorId === "me"
  const n = p.helpers ?? 0
  const goal = p.helpGoal ?? 3
  const full = n >= goal
  return (
    <div className="w-[min(100%,300px)] overflow-hidden rounded-[14px] border-2 border-[#172e5b] bg-white">
      <div className="flex items-center gap-2 bg-[#e6f6f8] px-2.5 py-1.5">
        {/* #e6f6f8 — the teal at 10 % on white, the card's band */}
        <img src={helpIcon} alt="" aria-hidden className="size-8 shrink-0 object-contain" />
        <p className="min-w-0 flex-1 text-[calc(7.4px*var(--ts))] font-black text-[#172e5b]">
          {mine ? "طلبت معاونة" : "يطلب معاونة"}
          {p.subject && <span className="font-bold text-[#586989]"> · {towerInfo(p.subject).ar}</span>}
        </p>
        {p.subject && <TowerCrop src={towerArt(p.subject)} className="h-8 w-7 shrink-0" />}
      </div>
      <p dir="auto" className="px-2.5 pt-2 text-[calc(8px*var(--ts))] font-bold leading-relaxed text-[#172e5b]">
        {p.text}
      </p>
      <div className="flex items-center gap-2 p-2.5">
        <div className="relative h-5 min-w-0 flex-1 overflow-hidden rounded-full border-2 border-[#172e5b] bg-[#172e5b]/10">
          <div className="h-full rounded-full bg-[linear-gradient(#d4f36b,#8cc614)] transition-[width] duration-500" style={{ width: `${Math.min(100, (n / goal) * 100)}%` }} />
          <span className="absolute inset-0 grid place-items-center text-[calc(6.6px*var(--ts))] font-black text-white [-webkit-text-stroke:2.5px_#172e5b] [paint-order:stroke_fill]">
            {Math.min(n, goal)}/{goal}
          </span>
        </div>
        {mine ? (
          <span className="shrink-0 text-[calc(7px*var(--ts))] font-black text-[#586989]">{full ? "تعاونت ✓" : "يستنّى…"}</span>
        ) : full || p.helpedByMe ? (
          <span className="shrink-0 text-[calc(7px*var(--ts))] font-black text-[#6a9a0c]">{p.helpedByMe ? "عاونت ✓" : "تعاون ✓"}</span>
        ) : (
          <button type="button" onClick={onHelp} className={cn(goldBtn, "h-10 shrink-0 px-4 text-[calc(8px*var(--ts))]")}>
            عاون
          </button>
        )}
      </div>
    </div>
  )
}

/** A friendly challenge (the clan chat's friendly battle) — a quiz duel on a subject. */
function DuelCard({ p, onAccept }: { p: TownChatPost; onAccept: () => void }) {
  const mine = p.authorId === "me"
  return (
    <div className="w-[min(100%,300px)] overflow-hidden rounded-[14px] border-2 border-[#172e5b] bg-white">
      <div className="flex items-center gap-2 bg-[#fdecea] px-2.5 py-1.5">
        {/* #fdecea — the coral at 10 % on white, the duel's band */}
        <img src={duelIcon} alt="" aria-hidden className="size-8 shrink-0 object-contain" />
        <p className="min-w-0 flex-1 text-[calc(7.4px*var(--ts))] font-black text-[#172e5b]">
          تحدّي ودّي{p.subject && <span className="font-bold text-[#586989]"> · {towerInfo(p.subject).ar}</span>}
        </p>
      </div>
      <p dir="auto" className="px-2.5 pt-2 text-[calc(8px*var(--ts))] font-bold leading-relaxed text-[#172e5b]">
        {p.text}
      </p>
      <div className="flex justify-end p-2.5">
        {mine ? null : p.accepted ? (
          <span className="text-[calc(7px*var(--ts))] font-black text-[#6a9a0c]">قبلت ✓ — قريباً</span>
        ) : (
          <button type="button" onClick={onAccept} className={cn(limeBtn, "h-10 px-5 text-[calc(8px*var(--ts))]")}>
            قبول
          </button>
        )}
      </div>
    </div>
  )
}

function Reactions({ p, open, onToggle, onReact }: { p: TownChatPost; open: boolean; onToggle: () => void; onReact: (e: string) => void }) {
  const entries = Object.entries(p.reactions).filter(([, n]) => n > 0)
  return (
    <div className="mt-1 flex flex-wrap items-center gap-1">
      {entries.map(([e, n]) => (
        <button
          key={e}
          type="button"
          data-uisfx="reaction"
          onClick={() => onReact(e)}
          className={cn(
            "flex h-7 items-center gap-1 rounded-full border-2 px-2 text-[calc(7px*var(--ts))] font-black tabular-nums transition-transform active:scale-95",
            p.myReaction === e ? "border-[#0491a5] bg-[#e6f6f8] text-[#0491a5]" : "border-[#172e5b]/10 bg-white text-[#586989]",
          )}
        >
          <span>{e}</span>
          {n}
        </button>
      ))}
      <button
        type="button"
        aria-label="تفاعل"
        aria-expanded={open}
        data-uisfx={open ? "collapse" : "expand"}
        onClick={onToggle}
        className="grid h-7 w-8 place-items-center rounded-full border-2 border-[#172e5b]/10 bg-white text-[#586989] transition-transform active:scale-95"
      >
        <SmilePlus className="size-4" />
      </button>
      {open && (
        <div className="flex gap-0.5 rounded-full border-2 border-[#172e5b] bg-white px-1 motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:fade-in-0">
          {EMOJIS.map((e) => (
            <button key={e} type="button" data-uisfx="reaction" onClick={() => onReact(e)} className="grid size-8 place-items-center text-[15px] transition-transform hover:scale-125 active:scale-95">
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- groups */

function GroupList({ groups, onOpen, onJoin, onAsk }: { groups: TownChatGroup[]; onOpen: (g: TownChatGroup) => void; onJoin: (g: TownChatGroup) => void; onAsk: (g: TownChatGroup) => void }) {
  const sorted = [...groups].sort((a, z) => Number(z.joined) - Number(a.joined))
  return (
    <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain p-2.5">
      {sorted.map((g) => (
        <li key={g.id} className="flex items-center gap-2.5 rounded-[14px] border-2 border-[#172e5b]/15 bg-white p-2">
          <span className="grid size-12 shrink-0 place-items-center rounded-[10px] bg-[linear-gradient(#cfeef5,#f3fbf0)]">
            {g.subject ? <TowerCrop src={towerArt(g.subject)} className="h-10 w-9" /> : <img src={groupsIcon} alt="" aria-hidden className="size-9" />}
          </span>
          <div className="min-w-0 flex-1">
            <p dir="auto" className="truncate text-start text-[calc(8.2px*var(--ts))] font-black text-[#172e5b]">
              {g.name}
            </p>
            <p className="flex items-center gap-1.5 text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">
              <Users className="size-3.5" /> {g.members} عضو
              <span className={cn("rounded-full px-1.5 text-white", g.status === "public" ? "bg-[#0491a5]" : "bg-[#586989]")}>
                {g.status === "public" ? "مفتوحة" : "بالدعوة"}
              </span>
              {g.joined && <span className="text-[#6a9a0c]">✓ عضو</span>}
            </p>
          </div>
          {g.joined ? (
            <button type="button" onClick={() => onOpen(g)} className={cn(goldBtn, "h-10 shrink-0 px-4 text-[calc(8px*var(--ts))]")}>
              ادخل
            </button>
          ) : g.status === "public" ? (
            <button type="button" onClick={() => onJoin(g)} className={cn(limeBtn, "h-10 shrink-0 px-4 text-[calc(8px*var(--ts))]")}>
              انضمّ
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onAsk(g)}
              className="h-10 shrink-0 rounded-[10px] border-2 border-[#172e5b] bg-white px-3 text-[calc(7.4px*var(--ts))] font-black text-[#172e5b] transition-transform active:scale-95"
            >
              اطلب دعوة
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
