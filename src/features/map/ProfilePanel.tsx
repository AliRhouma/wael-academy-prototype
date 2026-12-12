import { useState, type ReactNode } from "react"
import { Bell, BellRing, Check, Lock, Pencil, Volume2, VolumeX, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { PACK_LABELS, setSoundEnabled, setSoundPack, setSoundVolume, sfx, useSound, useSoundVolume } from "@/features/student-v2/sound"
import { useAuth } from "@/stores/useAuth"
import { useData } from "@/stores/useData"
import { useGuestProfile, type GameProfile } from "./guestProfile"
import { yearById, yearLabel } from "@/features/mobilegame/onboarding/flow"
import avatarArt from "@/assets/hud/avatar.webp"
import starIcon from "@/assets/hud/star.webp"
import settingsIcon from "@/assets/hud/settings.webp"
import { TabButton } from "./StudyPanel"

/**
 * The avatar's panel — laid out like a city-builder's settings window (the user's reference: a big framed
 * window over the village, folder tabs along its top, a red ✕ at the top right, a light sheet with chunky green
 * buttons). Two tabs:
 *
 *  - « الملف الشخصي »: the student's personal information (the signed-in account: name, phone, e-mail, year,
 *    school, city, area — « — » where it's empty);
 *  - « الإعدادات »: notifications, the platform language, the class (locked: a registered subscription), and
 *    changing the password (current, new, again — the two rules ticked live).
 *
 * Display + local state only (no auth engine): the password form checks its two rules and says it's done.
 * Flat like the rest of the game HUD (no bottom lip). Light-theme literals on painted art: navy #172e5b,
 * cream #fbf3e4, deep teal #0b2d3a, lime #d4f36b → #8cc614, coral #e0584a.
 */
type Tab = "profile" | "settings"
type Lang = "ar" | "fr" | "en"

const LANGS: { key: Lang; label: string }[] = [
  { key: "ar", label: "العربية" },
  { key: "fr", label: "Français" },
  { key: "en", label: "English" },
]

const lime =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[12px] border-2 border-[#172e5b] bg-[linear-gradient(#d4f36b,#8cc614_65%)] px-5 text-[calc(8.6px*var(--ts))] font-black text-white shadow-[inset_0_3px_0_rgb(255_255_255/.55)] transition-transform [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill] active:scale-95 disabled:opacity-45 disabled:active:scale-100"
// #d4f36b → #8cc614 — the brand lime lit then deepened, the reference's green buttons in our colours

export function ProfilePanel({ level, yearId, onSay, onClose }: { level: number; yearId: string; onSay: (text: string) => void; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("profile")
  const user = useAuth((s) => s.currentUser)
  const signInAs = useAuth((s) => s.signInAs)
  const updateUser = useData((s) => s.updateUser)
  const guest = useGuestProfile((s) => s.profile)
  const saveGuest = useGuestProfile((s) => s.save)
  // the signed-in account's details, else the demo profile's
  const profile: GameProfile = user
    ? { name: user.name, phone: user.phone, email: user.email, school: user.school, city: user.city, town: user.town }
    : guest
  const save = (p: GameProfile) => {
    if (user) {
      const patch = { name: p.name, phone: p.phone ?? user.phone, email: p.email, school: p.school, city: p.city, town: p.town }
      updateUser(user.id, patch)
      signInAs({ ...user, ...patch })
    } else saveGuest(p)
    sfx("success")
    onSay("تسجّلت المعلومات ✓")
  }
  const pick = (t: Tab) => {
    if (t === tab) return
    sfx("toggle-on")
    setTab(t)
  }
  // the student's year: their account's, else the one their town was built for
  const year = yearLabel(yearById(user?.yearIds?.[0] ?? yearId)) || "—"

  return (
    <div className="absolute inset-0 z-50 grid place-items-center" dir="ltr" style={{ padding: "calc(var(--gs-top) + 8px) calc(var(--gs-right) + 16px) calc(var(--gs-bottom) + 8px) calc(var(--gs-left) + 16px)" }}>
      <button
        type="button"
        aria-label="سكّر"
        data-uisfx="close"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#041e24]/45 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200"
        // #041e24 — the deep teal darkened, the veil over the town
      />
      <section
        dir="rtl"
        lang="ar"
        aria-label="الملف الشخصي"
        className="relative flex h-full max-h-[400px] w-full max-w-[760px] flex-col rounded-[20px] border-2 border-[#172e5b] bg-[#0b2d3a] p-2 shadow-[0_14px_40px_rgb(0_0_0/.45)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-200"
      >
        {/* folder tabs from the LEFT, the ✕ at the top RIGHT (fixed corners in every language) */}
        <div dir="ltr" className="flex items-end gap-1.5 px-1" role="tablist">
          <TabButton on={tab === "profile"} icon={avatarArt} label="الملف الشخصي" onClick={() => pick("profile")} />
          <TabButton on={tab === "settings"} icon={settingsIcon} label="الإعدادات" onClick={() => pick("settings")} />
          <button
            type="button"
            onClick={onClose}
            data-uisfx="close"
            aria-label="سكّر"
            className="ml-auto mb-1.5 grid size-10 shrink-0 place-items-center rounded-[10px] border-2 border-[#172e5b] bg-[linear-gradient(#ff8a7a,#e0584a_60%)] text-white shadow-[inset_0_3px_0_rgb(255_255_255/.45)] transition-transform active:scale-95"
            // #ff8a7a → #e0584a — the brand coral, the reference's red close button
          >
            <X className="size-6" strokeWidth={3.4} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[14px] rounded-tl-none border-2 border-[#172e5b] bg-[#fbf3e4] text-[#172e5b] [scrollbar-width:thin]">
          {tab === "profile" ? (
            <ProfileTab profile={profile} year={year} level={level} onSave={save} />
          ) : (
            <SettingsTab year={year} onSay={onSay} />
          )}
        </div>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------- profile */

const FIELDS: { key: keyof GameProfile; label: string; ltr?: boolean; type?: string }[] = [
  { key: "name", label: "الاسم الكامل" },
  { key: "phone", label: "الرقم", ltr: true, type: "tel" },
  { key: "email", label: "الإيميل", ltr: true, type: "email" },
  { key: "school", label: "المدرسة" },
  { key: "city", label: "المدينة" },
  { key: "town", label: "المنطقة" },
]

/**
 * The student's card: the band (avatar, level, name), then « المعلومات الشخصية ». « عدّل » turns the fields
 * into inputs (the year stays: the class is locked, see the settings); « سجّل » saves, « إلغاء » drops the edit.
 */
function ProfileTab({ profile, year, level, onSave }: { profile: GameProfile; year: string; level: number; onSave: (p: GameProfile) => void }) {
  const [draft, setDraft] = useState<GameProfile | null>(null)
  const editing = draft !== null
  const set = (k: keyof GameProfile, v: string) => setDraft((d) => (d ? { ...d, [k]: v } : d))
  const valid = !draft || draft.name.trim().length >= 2
  const commit = () => {
    if (!draft || !valid) return
    const clean = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, typeof v === "string" ? v.trim() || undefined : v])) as GameProfile
    onSave({ ...clean, name: draft.name.trim() })
    setDraft(null)
  }
  const show = (k: keyof GameProfile) => profile[k]

  return (
    <div className="flex flex-col gap-3 p-3">
      {/* who: the 3D avatar with the town level on its star, the name */}
      <div className="flex items-center gap-3 rounded-[14px] bg-[linear-gradient(90deg,#0491a5,#2fc4d6)] p-2.5 text-white">
        {/* #0491a5 → #2fc4d6 — the brand teal band, as the reference's blue banner */}
        <span className="relative size-14 shrink-0 rounded-[12px] border-2 border-[#172e5b] bg-white p-[2px]">
          <img src={avatarArt} alt="" aria-hidden className="size-full rounded-[9px] object-cover" draggable={false} />
          <span className="absolute -right-2.5 -top-2.5 grid size-8 place-items-center">
            <img src={starIcon} alt="" aria-hidden className="absolute inset-0 size-full" draggable={false} />
            <span className="relative text-[calc(7.4px*var(--ts))] font-black tabular-nums text-white [-webkit-text-stroke:2.5px_#172e5b] [paint-order:stroke_fill]">{level}</span>
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <p dir="auto" className="truncate text-right text-[calc(11px*var(--ts))] font-black [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill]">
            {profile.name}
          </p>
          <p className="text-[calc(7.4px*var(--ts))] font-bold text-white/85">مستوى المدينة {level}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 px-1">
        <h3 className="flex-1 text-[calc(8.6px*var(--ts))] font-black">المعلومات الشخصية</h3>
        {editing ? (
          <>
            <button
              type="button"
              data-uisfx="cancel"
              onClick={() => setDraft(null)}
              className="h-10 rounded-[10px] border-2 border-[#172e5b] bg-white px-4 text-[calc(7.8px*var(--ts))] font-black transition-transform active:scale-95"
            >
              إلغاء
            </button>
            <button type="button" onClick={commit} disabled={!valid} className={cn(lime, "h-10")}>
              <Check className="size-5 text-[#172e5b]" strokeWidth={3} /> سجّل
            </button>
          </>
        ) : (
          <button
            type="button"
            data-uisfx="open"
            onClick={() => setDraft({ ...profile })}
            className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border-2 border-[#172e5b] bg-white px-4 text-[calc(7.8px*var(--ts))] font-black transition-transform active:scale-95"
          >
            <Pencil className="size-4" strokeWidth={2.6} /> عدّل
          </button>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-2">
        {FIELDS.map((f) => (
          <div key={f.key} className={cn("rounded-[12px] border-2 bg-white px-3 py-2", editing ? "border-[#0491a5]/40" : "border-[#172e5b]/12")}>
            <dt className="text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">{f.label}</dt>
            <dd>
              {editing ? (
                <input
                  type={f.type ?? "text"}
                  dir={f.ltr ? "ltr" : "auto"}
                  value={draft?.[f.key] ?? ""}
                  onChange={(e) => set(f.key, e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && commit()}
                  placeholder="—"
                  className="mt-0.5 h-8 w-full rounded-[8px] border-2 border-[#172e5b]/15 bg-[#fbf3e4] px-2 text-right text-[calc(8px*var(--ts))] font-black outline-none focus:border-[#0491a5]"
                />
              ) : (
                <p dir={f.ltr ? "ltr" : "auto"} className={cn("truncate text-right text-[calc(8.4px*var(--ts))] font-black", !show(f.key) && "text-[#586989]/60")}>
                  {show(f.key) || "—"}
                </p>
              )}
            </dd>
          </div>
        ))}
        <div className="rounded-[12px] border-2 border-[#172e5b]/12 bg-white px-3 py-2">
          <dt className="flex items-center gap-1 text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">
            العام {editing && <Lock className="size-3" />}
          </dt>
          <dd className="truncate text-right text-[calc(8.4px*var(--ts))] font-black">{year}</dd>
        </div>
      </dl>
      {editing && !valid && <p className="px-1 text-[calc(7px*var(--ts))] font-bold text-[#e0584a]">الاسم لازم يكون فيه زوز حروف على الأقل.</p>}
    </div>
  )
}

/* ------------------------------------------------------------ settings */

function SettingsTab({ year, onSay }: { year: string; onSay: (text: string) => void }) {
  const [notif, setNotif] = useState(false)
  const [lang, setLang] = useState<Lang>("ar")
  const [cur, setCur] = useState("")
  const [next, setNext] = useState("")
  const [again, setAgain] = useState("")
  const differs = next.length > 0 && next !== cur
  const same = again.length > 0 && again === next
  const ready = cur.length > 0 && next.length >= 6 && differs && same

  return (
    <div className="flex flex-col gap-3 p-3">
      <Section title="الإعدادات">
        <Row title="الإشعارات" body="فعّلها باش يوصلك تنبيه قبل الحصّة وكي يطلع تسجيل جديد.">
          <button
            type="button"
            data-uisfx={notif ? "toggle-off" : "toggle-on"}
            onClick={() => setNotif(!notif)}
            aria-pressed={notif}
            className={cn(
              notif
                ? "inline-flex h-11 items-center gap-2 rounded-[12px] border-2 border-[#172e5b] bg-white px-4 text-[calc(8.2px*var(--ts))] font-black text-[#6a9a0c] transition-transform active:scale-95"
                : lime,
            )}
          >
            {notif ? <BellRing className="size-5" strokeWidth={2.6} /> : <Bell className="size-5 text-[#172e5b]" strokeWidth={2.6} />}
            {notif ? "مفعّلة" : "فعّل الإشعارات"}
          </button>
        </Row>
        <Row title="اللغة" body="لغة المنصّة: العربية، الفرنسية ولّا الأنقليزية.">
          <div dir="ltr" className="flex gap-1.5" role="radiogroup" aria-label="اللغة">
            {LANGS.map((l) => (
              <button
                key={l.key}
                type="button"
                role="radio"
                aria-checked={lang === l.key}
                data-uisfx="select"
                onClick={() => setLang(l.key)}
                className={cn(
                  "h-11 rounded-[12px] border-2 px-3.5 text-[calc(8px*var(--ts))] font-black transition-transform active:scale-95",
                  lang === l.key
                    ? "border-[#172e5b] bg-[linear-gradient(#d4f36b,#8cc614_65%)] text-white shadow-[inset_0_3px_0_rgb(255_255_255/.55)] [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill]"
                    : "border-[#172e5b]/20 bg-white text-[#172e5b]",
                )}
              >
                {l.label}
              </button>
            ))}
          </div>
        </Row>
      </Section>

      <SoundSection />

      <Section title="قسمك ومادّتك الاختيارية">
        <Row title="القسم" body="القسم متاعك مسكّر: عندك اشتراك مسجّل في الأكاديمية. باش تبدّلو، كلّم الإدارة.">
          <span className="inline-flex h-11 items-center gap-2 rounded-[12px] border-2 border-[#172e5b]/20 bg-[#172e5b]/5 px-3 text-[calc(8px*var(--ts))] font-black">
            {year}
            <span className="inline-flex items-center gap-1 rounded-full bg-[#172e5b] px-2 py-0.5 text-[calc(6.6px*var(--ts))] text-white">
              <Lock className="size-3" /> مسكّر
            </span>
          </span>
        </Row>
      </Section>

      <Section title="بدّل كلمة السر">
        <p className="-mt-1 px-1 text-[calc(7.2px*var(--ts))] font-bold text-[#586989]">كلمة سر جديدة تخصّك وحدك، أحسن من كلمة السر اللي بدينا بيها.</p>
        <div className="grid grid-cols-3 gap-2">
          <Pass label="كلمة السر الحالية" value={cur} onChange={setCur} />
          <Pass label="كلمة السر الجديدة" value={next} onChange={setNext} />
          <Pass label="عاود اكتبها" value={again} onChange={setAgain} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Rule ok={differs}>مختلفة على الحالية</Rule>
          <Rule ok={same}>الكلمتين كيف كيف</Rule>
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              sfx("success")
              setCur("")
              setNext("")
              setAgain("")
              onSay("تبدّلت كلمة السر ✓")
            }}
            className={cn(lime, "ms-auto")}
          >
            بدّل كلمة السر
          </button>
        </div>
      </Section>
    </div>
  )
}

/**
 * « الصوت » — the game's sounds, as a city-builder's settings show them: the sound effects on / off, their
 * volume as a chunky bar with a speaker at its end (tap or drag it), and the sounds' style (uisfx packs) — a
 * tap plays a sample. Remembered by the player (`sound.ts`, localStorage), shared with the student space.
 */
function SoundSection() {
  const { enabled, pack } = useSound()
  const volume = useSoundVolume()
  const pct = Math.round(volume * 100)
  const setFrom = (el: HTMLElement, clientX: number) => {
    const r = el.getBoundingClientRect()
    // the bar fills from the RIGHT in Arabic (RTL), like the reading
    setSoundVolume((r.right - clientX) / r.width)
  }
  return (
    <Section title="الصوت">
      <Row title="المؤثرات الصوتية" body="صوت صغير مع كل حركة: كي تنزل على زرّ، تحلّ نافذة، تبعث رسالة…">
        <button
          type="button"
          onClick={() => setSoundEnabled(!enabled)}
          aria-pressed={enabled}
          className={cn(
            enabled
              ? lime
              : "inline-flex h-11 items-center gap-2 rounded-[12px] border-2 border-[#172e5b] bg-white px-4 text-[calc(8.2px*var(--ts))] font-black text-[#586989] transition-transform active:scale-95",
          )}
        >
          {enabled ? <Volume2 className="size-5 text-[#172e5b]" strokeWidth={2.6} /> : <VolumeX className="size-5" strokeWidth={2.6} />}
          {enabled ? "مشغّل" : "مسكّر"}
        </button>
      </Row>
      <Row title="قوّة الصوت" body={enabled ? `${pct} %` : "شغّل المؤثرات باش تبدّلها."}>
        <div className={cn("flex w-56 items-center gap-2", !enabled && "pointer-events-none opacity-45")}>
          <div
            role="slider"
            tabIndex={0}
            aria-label="قوّة الصوت"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              setFrom(e.currentTarget, e.clientX)
            }}
            onPointerMove={(e) => e.buttons && setFrom(e.currentTarget, e.clientX)}
            onPointerUp={() => sfx("select")}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setSoundVolume(volume + 0.1)
              if (e.key === "ArrowRight") setSoundVolume(volume - 0.1)
            }}
            className="relative h-5 flex-1 cursor-pointer touch-none overflow-hidden rounded-full border-2 border-[#172e5b] bg-[#172e5b]/10 outline-none focus-visible:ring-2 focus-visible:ring-[#0491a5]"
          >
            <div className="absolute inset-y-0 right-0 rounded-full bg-[linear-gradient(#d4f36b,#8cc614)]" style={{ width: `${pct}%` }} />
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-[#172e5b] bg-white">
            <Volume2 className="size-5" strokeWidth={2.6} />
          </span>
        </div>
      </Row>
      <div className={cn("flex flex-col gap-1.5 border-t-2 border-[#172e5b]/[.06] pt-2", !enabled && "pointer-events-none opacity-45")}>
        <p className="text-[calc(8.2px*var(--ts))] font-black">نوع الصوت</p>
        <div dir="ltr" className="flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]" role="radiogroup" aria-label="نوع الصوت">
          {PACK_LABELS.map((p) => (
            <button
              key={p.pack}
              type="button"
              role="radio"
              aria-checked={pack === p.pack}
              title={p.hint}
              onClick={() => setSoundPack(p.pack)}
              className={cn(
                "flex h-11 shrink-0 flex-col items-center justify-center rounded-[12px] border-2 px-3 transition-transform active:scale-95",
                pack === p.pack ? "border-[#172e5b] bg-[#0491a5] text-white" : "border-[#172e5b]/20 bg-white text-[#172e5b]",
              )}
            >
              <span className="text-[calc(7.6px*var(--ts))] font-black leading-tight">{p.label}</span>
              <span dir="rtl" className={cn("text-[calc(5.8px*var(--ts))] font-bold leading-tight", pack === p.pack ? "text-white/80" : "text-[#586989]")}>
                {p.hint}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Section>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-[14px] border-2 border-[#172e5b]/12 bg-white p-3">
      <h3 className="text-[calc(9px*var(--ts))] font-black">{title}</h3>
      {children}
    </section>
  )
}

function Row({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-t-2 border-[#172e5b]/[.06] pt-2 first-of-type:border-t-0 first-of-type:pt-0">
      <div className="min-w-0 flex-1">
        <p className="text-[calc(8.2px*var(--ts))] font-black">{title}</p>
        <p className="text-[calc(7px*var(--ts))] font-bold leading-snug text-[#586989]">{body}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Pass({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[calc(6.8px*var(--ts))] font-bold text-[#586989]">{label}</span>
      <input
        type="password"
        dir="ltr"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 rounded-[10px] border-2 border-[#172e5b]/25 bg-white px-3 text-[calc(8px*var(--ts))] font-bold outline-none focus:border-[#0491a5]"
      />
    </label>
  )
}

function Rule({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-[calc(7px*var(--ts))] font-black", ok ? "text-[#6a9a0c]" : "text-[#586989]/70")}>
      <span className={cn("grid size-4 place-items-center rounded-full", ok ? "bg-[#8cc614] text-white" : "bg-[#172e5b]/10")}>{ok && <Check className="size-3" strokeWidth={3.4} />}</span>
      {children}
    </span>
  )
}
