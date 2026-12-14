import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import { AlertCircle, Eye, EyeOff, MessageSquareText } from "lucide-react"
import { cn } from "@/lib/utils"
import { sfx } from "@/features/student-v2/sound"
import { useAuth } from "@/stores/useAuth"
import { matiereOf } from "@/data/matiere"
import { DEMO_CODE, LEVELS, MIN_PASSWORD, RESEND_AFTER_S, normalizePhone, phoneTaken, register } from "@/features/auth/auth"
import { gInput } from "@/features/game/shared/ui"
import waelPeek from "@/assets/characters/web/wael_peek.webp"
import { useGamePlatform } from "./MobileGameLayout"
import { usePlatformUi } from "./platformUi"
import { GameDialog } from "./GameDialog"
import { FlowScreen, STEPS, useGameShake, usePlatformCorners } from "./onboarding/parts"
import { useOnboarding, useScore } from "./onboarding/flow"

/**
 * « أعمل كونط » — the account that KEEPS what the student just made.
 *
 * The end side shows what's being saved (Wael, the matière, the score, the
 * points, the level) so the form reads as « save », not « register ». The
 * start side asks the least, one small step at a time (landscape: ~300 px):
 *   1. name + phone (+216 fixed, grouped « 29 340 118 » as you type)
 *   2. the 6-digit SMS code — one real input drawn as six boxes that stay
 *      left-to-right; the "SMS" arrives as a banner at the top of the phone
 *      (tap it to fill, as the system's code suggestion would); paste fills
 *      all six; a wrong code shakes and clears; « أرجع ابعث الكود » after 60 s
 *   3. a password (the app signs in with it, like /connexion) and, optional,
 *      a parent's number (docs/onboarding/ux-best-practices.md)
 * The level comes from the loading screen's question, pre-filled on the first
 * step and changeable there.
 *
 * Laid out as a pop-up in the middle of the dimmed town, وائل peeking over its
 * top edge (a Scenario render: head, shoulders and fingers curled over the
 * edge) — his line is the card's subtitle.
 */
/** The peek render (560 × 429): the straight cut under his shirt sits at 90.6 % of its height — the card's top edge. */
const PEEK = { w: 124, ratio: 429 / 560, edge: 0.9056 }
/** What وائل says beside his head, per step — one short line; on the last step the card's own « آخر حاجة » is enough. */
const SAYS: Partial<Record<"phone" | "code" | "finish", string>> = {
  phone: "اعمل كونط باش تطوّر مدينتك!",
  code: "شوف الميساج، فيه الكود.",
}
type Step = "phone" | "code" | "finish"
const STEP_N: Record<Step, number> = { phone: 1, code: 2, finish: 3 }

/** « 29340118 » → « 29 340 118 ». */
function groupPhone(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 8)].filter(Boolean).join(" ")
}

export default function RegisterScreen() {
  const navigate = useNavigate()
  const ui = usePlatformUi()
  const ios = useGamePlatform() === "ios"
  const { card } = usePlatformCorners()
  const signInAs = useAuth((s) => s.signInAs)
  const { yearId, subject, finished } = useOnboarding()
  const { right, total, points } = useScore()

  const [step, setStep] = useState<Step>("phone")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [code, setCode] = useState("")
  const [password, setPassword] = useState("")
  const [shown, setShown] = useState(false)
  const [parent, setParent] = useState("")
  const [levelId, setLevelId] = useState(yearId ?? "")
  const [error, setError] = useState<string | null>(null)
  const [sms, setSms] = useState(false)
  const [left, setLeft] = useState(RESEND_AFTER_S)
  const [shake, triggerShake] = useGameShake()
  const codeRef = useRef<HTMLInputElement>(null)
  const ids = { name: useId(), phone: useId(), code: useId(), pw: useId(), parent: useId(), level: useId() }

  // The resend countdown, while on the code step.
  useEffect(() => {
    if (step !== "code" || left <= 0) return
    const t = window.setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [step, left])

  function fail(msg: string) {
    setError(msg)
    sfx("error")
    triggerShake()
  }

  function sendCode(e?: FormEvent) {
    e?.preventDefault()
    if (name.trim().length < 2) return fail("أكتب اسمك.")
    if (normalizePhone(phone).length !== 8) return fail("نومرو التليفون فيه 8 أرقام.")
    if (phoneTaken(phone)) return fail("النومرو هذا عندو كونط. أدخل بيه.")
    if (!levelId) return fail("اختار المستوى متاعك.")
    setError(null)
    sfx("send")
    setStep("code")
    setCode("")
    setLeft(RESEND_AFTER_S)
    // The SMS lands a beat after the tap, as a real one would.
    window.setTimeout(() => {
      setSms(true)
      sfx("receive")
    }, 900)
    window.setTimeout(() => codeRef.current?.focus(), 50)
  }

  function typeCode(raw: string) {
    const d = raw.replace(/\D/g, "").slice(0, 6)
    setCode(d)
    setError(null)
    if (d.length < 6) return
    if (d === DEMO_CODE) {
      sfx("success")
      setSms(false)
      setStep("finish")
    } else {
      fail("الكود غالط. ثبّت في الميساج وعاود.")
      setCode("")
    }
  }

  function create(e: FormEvent) {
    e.preventDefault()
    // optional — but if it's there, it must be a full number
    if (parent && normalizePhone(parent).length !== 8) return fail("نومرو الولي فيه 8 أرقام.")
    const res = register({ fullName: name, phone, levelId, password })
    if (!res.ok) return fail(res.error)
    sfx("connect")
    signInAs(res.user)
    navigate("/mobilegame/accueil", { viewTransition: true })
  }

  const label = "mb-1 block text-[calc(8px*var(--ts))] font-bold text-v2-ink"
  const field = cn(gInput, ui.input, ui.inputText)
  const titles: Record<Step, [string, ReactNode]> = {
    phone: ["تسجيل الدخول", "اسمك، نومرو تليفونك والمستوى متاعك."],
    code: [
      "ثبّت النومرو",
      <>
        بعثنالك كود بـ <bdi dir="ltr">6</bdi> أرقام على <bdi dir="ltr" className="font-bold">+216 {groupPhone(phone)}</bdi>
      </>,
    ],
    finish: ["آخر حاجة", "كلمة سر باش تدخل بيها من أي تليفون."],
  }

  return (
    <FlowScreen
      step={STEPS.result}
      progress={(STEP_N[step] - 0.5) / 3}
      center
      back={step === "phone" ? (finished ? "/mobilegame/resultat" : "/mobilegame/chargement") : undefined}
      backLabel="رجوع"
      end={
        step === "phone" ? null : (
          <button
            type="button"
            data-uisfx="back"
            onClick={() => {
              setStep(step === "finish" ? "code" : "phone")
              setSms(false)
              setError(null)
            }}
            className={cn(ui.link, "text-[calc(8px*var(--ts))]")}
          >
            {step === "code" ? "بدّل النومرو" : "رجوع"}
          </button>
        )
      }
      overlay={
        sms && (
          <button
            type="button"
            data-uisfx="paste"
            onClick={() => typeCode(DEMO_CODE)}
            className={cn(
              "absolute inset-x-0 top-2 z-30 mx-auto flex w-[min(420px,70%)] items-center gap-3 px-3 py-2.5 text-start motion-safe:animate-[game-banner-in_400ms_cubic-bezier(.2,.8,.2,1)]",
              // iOS: a notification banner — frosted, 22 pt corners; Android: a heads-up card on the tonal surface.
              ios
                ? "rounded-[22px] bg-v2-surface/90 shadow-[0_8px_22px_-8px_rgb(0_0_0/.35)] backdrop-blur-xl backdrop-saturate-150"
                : "m3-ripple rounded-[20px] bg-v2-surface shadow-[0_6px_24px_rgb(0_0_0/.22)]",
            )}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-v2-brand text-white">
              <MessageSquareText className="size-5" strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between text-[calc(7.1px*var(--ts))] font-bold text-v2-ink-2">
                <bdi dir="ltr">Wael Academy</bdi> <span>توّا</span>
              </span>
              <span className="block text-[calc(8px*var(--ts))] font-semibold leading-snug text-v2-ink">
                الكود متاعك: <bdi dir="ltr" className="font-black tracking-wider">{DEMO_CODE}</bdi> — اضغط هنا باش تعمّرو
              </span>
            </span>
          </button>
        )
      }
    >
      {/* the account is a pop-up over the dimmed town — « don't lose your town » (docs/video-research) — with
          وائل peeking over its top edge: the straight cut of the render on the card's border, his fingers over it */}
      <div className="relative w-[min(560px,84%)]" style={{ marginTop: PEEK.w * PEEK.ratio * PEEK.edge }}>
        <img
          src={waelPeek}
          alt="وائل يطلّ من فوق"
          draggable={false}
          className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 select-none motion-safe:animate-[game-rise_420ms_cubic-bezier(.2,.8,.2,1)_120ms_both]"
          style={{ width: PEEK.w, top: -PEEK.w * PEEK.ratio * PEEK.edge }}
        />
        {/* his voice: a small bubble beside his head (the Scenario bubble, whole and mirrored so its tail points
            back at him), its line following the step; it sits just left of his face, never over it */}
        {SAYS[step] && (
        <GameDialog
          key={step}
          flip
          className="tut-say-sm pointer-events-none !absolute z-10 motion-safe:animate-[game-pop_320ms_cubic-bezier(.34,1.56,.64,1)_380ms_both]"
          style={{ width: 160, right: `calc(50% + ${PEEK.w * 0.16}px)`, bottom: `calc(100% + ${PEEK.w * PEEK.ratio * 0.24}px)` }}
        >
          <p className="text-[calc(8px*var(--ts))] font-extrabold leading-snug text-[#172e5b]">{SAYS[step]}</p>
        </GameDialog>
        )}
      <div
        className={cn(
          "max-h-[calc(100cqh-210px)] overflow-y-auto rounded-[24px] border-2 border-[#172e5b] bg-white p-3 pt-3 text-center shadow-[0_5px_0_#172e5b] motion-safe:animate-[game-pop_320ms_cubic-bezier(.34,1.56,.64,1)]",
          // the play skin's panel: white, a flat 2 px navy outline and a solid navy base (#172e5b, light-theme ink
          // as a literal — the pop-up keeps its colours over the painted town)
          shake,
        )}
      >
        <h1 className="text-[calc(12.5px*var(--ts))] font-black leading-tight text-v2-ink">{titles[step][0]}</h1>
        <p className="mb-2 text-[calc(7.5px*var(--ts))] text-v2-ink-2">
          {step === "phone" && finished && subject ? `نحفظولك ${matiereOf(subject)} · ${right}/${total} · +${points} نقطة. ما تضيّعش مدينتك!` : titles[step][1]}
        </p>

        {step === "phone" && (
          <form onSubmit={sendCode} noValidate className="grid grid-cols-3 gap-x-2.5 gap-y-2 text-start">
            <div>
              <label htmlFor={ids.name} className={label}>
                اسمك
              </label>
              <input id={ids.name} autoComplete="name" placeholder="مثال: ياسمين" className={field} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label htmlFor={ids.phone} className={label}>
                نومرو التليفون
              </label>
              <div dir="ltr" className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[max(16px,calc(10px*var(--ts)))] font-bold text-v2-ink-2">+216</span>
                <input
                  id={ids.phone}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="29 340 118"
                  className={cn(field, "ps-16 tabular-nums")}
                  value={groupPhone(phone)}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 8))}
                />
              </div>
            </div>
            <div>
              <label htmlFor={ids.level} className={label}>
                المستوى
              </label>
              {/* pre-filled with the level picked on the loading screen; the student can change it here */}
              <select id={ids.level} className={field} value={levelId} onChange={(e) => setLevelId(e.target.value)}>
                <option value="">اختار المستوى</option>
                {LEVELS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            {error && <ErrorLine text={error} className="col-span-3" />}
            {/* the footer, the same on every step: the one action centred, the way back to login beside it */}
            <div className="col-span-3 mt-1 flex items-center justify-center gap-4">
              <button type="submit" className={cn(ui.cta, "min-w-[46%] text-[calc(9.5px*var(--ts))]")}>
                ابعثلي الكود
              </button>
              <Link viewTransition to="/mobilegame/connexion" data-uisfx="forward" className={cn(ui.link, "text-[calc(8px*var(--ts))] font-bold text-[#036b7a]!")}>
                {/* teal as text #036b7a (light-theme --v2-brand-text as a literal: the white card never flips) */}
                عندي كونط
              </Link>
            </div>
          </form>
        )}

        {step === "code" && (
          <div>
            <label htmlFor={ids.code} className="sr-only">
              كود التأكيد
            </label>
            <div dir="ltr" className="relative mx-auto flex w-fit gap-2" onClick={() => codeRef.current?.focus()}>
              {Array.from({ length: 6 }, (_, k) => {
                const active = k === Math.min(code.length, 5)
                return (
                  <span
                    key={k}
                    aria-hidden
                    className={cn(
                      "grid size-12 place-items-center border-2 bg-v2-surface text-[calc(12px*var(--ts))] font-black tabular-nums text-v2-ink transition-colors",
                      card,
                      code[k] ? "border-v2-ink/40" : active ? "border-v2-brand ring-4 ring-v2-brand/15" : "border-v2-ink/15",
                    )}
                  >
                    {code[k] ?? ""}
                  </span>
                )
              })}
              <input
                ref={codeRef}
                id={ids.code}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => typeCode(e.target.value)}
                className="absolute inset-0 cursor-text text-transparent caret-transparent opacity-0"
              />
            </div>
            {error && <ErrorLine text={error} className="mt-2" />}
            <p className="mt-3 text-[calc(7.5px*var(--ts))] text-v2-ink-2">
              {left > 0 ? (
                <>
                  ما وصلكش؟ تنجم تطلب واحد جديد بعد <bdi dir="ltr" className="font-bold tabular-nums">{left}</bdi> ثانية.
                </>
              ) : (
                <button type="button" data-uisfx="send" onClick={() => sendCode()} className={cn(ui.link, "text-[calc(8px*var(--ts))]")}>
                  أرجع ابعث الكود
                </button>
              )}
            </p>
          </div>
        )}

        {step === "finish" && (
          <form onSubmit={create} noValidate className="grid grid-cols-2 gap-x-3 gap-y-2 text-start">
            <div>
              <label htmlFor={ids.pw} className={label}>
                كلمة السر
              </label>
              <div className="relative">
                <input
                  id={ids.pw}
                  type={shown ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder={`${MIN_PASSWORD} حروف على الأقل`}
                  className={cn(field, "pe-12")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  data-uisfx={shown ? "toggle-off" : "toggle-on"}
                  aria-label={shown ? "أخفي كلمة السر" : "ورّي كلمة السر"}
                  onClick={() => setShown((s) => !s)}
                  className="absolute inset-y-0 end-0 grid w-12 place-items-center text-v2-ink-2 hover:text-v2-ink"
                >
                  {shown ? <EyeOff className="size-5" strokeWidth={1.9} /> : <Eye className="size-5" strokeWidth={1.9} />}
                </button>
              </div>
            </div>
            {/* the parent's number: always there, optional (no « under 18 » switch to flip first) */}
            <div>
              <label htmlFor={ids.parent} className={label}>
                نومرو الولي <span className="font-semibold text-v2-ink-2">(اختياري)</span>
              </label>
              <input
                id={ids.parent}
                dir="ltr"
                type="tel"
                inputMode="numeric"
                autoComplete="off"
                placeholder="29 340 118"
                className={cn(field, "tabular-nums")}
                value={groupPhone(parent)}
                onChange={(e) => setParent(e.target.value.replace(/\D/g, "").slice(0, 8))}
              />
            </div>
            {error && <ErrorLine text={error} className="col-span-2" />}
            <div className="col-span-2 mt-1 flex justify-center">
              <button type="submit" className={cn(ui.cta, "min-w-[46%] text-[calc(9.5px*var(--ts))]")}>
                اعمل الكونط
              </button>
            </div>
          </form>
        )}
      </div>
      </div>
    </FlowScreen>
  )
}

function ErrorLine({ text, className }: { text: string; className?: string }) {
  return (
    <p role="alert" className={cn("flex items-start gap-2 rounded-2xl bg-v2-live-soft px-3 py-2 text-[calc(7.5px*var(--ts))] font-semibold text-v2-live-strong", className)}>
      <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
      {text}
    </p>
  )
}
