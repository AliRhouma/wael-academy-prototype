import { useEffect, useState, type CSSProperties } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/stores/useAuth"
import townIsland from "@/assets/splash/town_island.webp"
import teacher from "@/assets/characters/web/wael_outfit_teacher.webp"
import hoodie from "@/assets/characters/web/wael_outfit_hoodie.webp"
import tunisian from "@/assets/characters/web/wael_outfit_tunisian.webp"
import sport from "@/assets/characters/web/wael_outfit_sport.webp"
import { MobileScreen } from "./MobileGameLayout"
import { usePlatformUi } from "./platformUi"
import { useOnboarding } from "./onboarding/flow"
import "./splash.css"

/**
 * The app's first screen — « مرحبا بيك في Wael Academy ».
 * Four وائل side by side on the START side (right in Arabic), each in another
 * outfit (Scenario renders of the « present » pose on the shared 512 × 768
 * canvas), all turned toward the END side, where the big cream dialogue sits
 * above the floating town. One lime « التالي » inside the dialogue.
 *
 * - First paint = the flat --v2-deep (the OS launch colour); the chapter
 *   gradient and the glow fade in. The CTA is tappable from frame one.
 * - Entrance under 600 ms (splash.css), first visit of the session only: the
 *   four rise one after the other, then the dialogue pops. One ambient loop
 *   (the island bob), asleep after 20 s; nothing moves under reduced motion.
 * - « التالي » goes where the student is in the story: a new guest → the
 *   welcome step, a guest who played the 3 questions → their result, a
 *   signed-in student → their town. « عندي كونط » lives on the welcome step.
 * - Per platform (wael-mobile-ios / -android): the CTA's size (50 pt capsule vs 56 dp).
 */

// the entrance plays once per session; coming back to the splash just shows it
let enteredThisSession = false

// right → left in Arabic: the one nearest the dialogue's tail comes last
const OUTFITS = [
  { src: sport, label: "رياضة", alt: "وائل في لبسة رياضة" },
  { src: tunisian, label: "تونسي", alt: "وائل بالشاشية والفرملة" },
  { src: hoodie, label: "كاجوال", alt: "وائل بالسويت" },
  { src: teacher, label: "أستاذ", alt: "وائل بالجاكيتة" },
]

/** After 20 s the island's bob goes to sleep. */
function useAsleep() {
  const [asleep, setAsleep] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setAsleep(true), 20000)
    return () => clearTimeout(t)
  }, [])
  return asleep
}

export default function SplashScreen() {
  const user = useAuth((s) => s.currentUser)
  const finished = useOnboarding((s) => s.finished)
  const ui = usePlatformUi()
  const asleep = useAsleep()
  const [enter] = useState(() => !enteredThisSession)
  useEffect(() => {
    enteredThisSession = true
  }, [])

  // one way forward, wherever the student is in the story
  const next = user ? "/mobilegame/accueil" : finished ? "/mobilegame/resultat" : "/mobilegame/bienvenue"

  return (
    <MobileScreen className={cn("bg-v2-deep text-white", enter && "sp-enter")}>
      {/* L1 — the chapter gradient, the brand's graph paper and a glow behind the town; they fade in over the flat launch colour */}
      <div aria-hidden className="sp-glow pointer-events-none absolute inset-0 bg-v2-chapter" />
      <div
        aria-hidden
        className="sp-glow pointer-events-none absolute inset-0 opacity-[.07]"
        style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }}
      />
      <div
        aria-hidden
        className="sp-glow pointer-events-none absolute inset-y-0 end-0 w-[50%]"
        style={{ background: "radial-gradient(52% 56% at 46% 56%, color-mix(in oklab, var(--v2-cta) 22%, transparent), transparent 70%)" }}
      />

      {/* L3 — the town floats at the END side (left in Arabic) */}
      {/* view-transition-name world-island: on « التالي » the town flies to its place in the flow */}
      <div
        className={cn("sp-bob absolute end-[calc(var(--gs-left)-1%)] top-[50%] w-[27%]", asleep && "sp-paused")}
        style={{ viewTransitionName: "world-island" }}
      >
        <img
          src={townIsland}
          alt="مدينة وائل: المدرسة، المكتبة، برج الرياضيات والبيت الأخضر"
          className="sp-island w-full select-none"
          // a soft contact shadow tinted with the deep teal, not black (A3)
          style={{ filter: "drop-shadow(0 18px 22px color-mix(in oklab, var(--v2-deep) 70%, black))" }}
          draggable={false}
        />
      </div>

      {/* L4 — the four وائل, standing in a row on the START side, all turned toward the town.
          The pose art faces the image's right, so each box is mirrored (on the wrapper, so the
          entrance's own scale animation doesn't undo it). */}
      <ul className="absolute bottom-[calc(var(--gs-bottom)-10px)] start-[calc(var(--gs-right)-2%)] h-[76%] w-[68%]">
        {OUTFITS.map((o, i) => (
          <li key={o.label} className="absolute bottom-0 h-full" style={{ insetInlineStart: `${i * 16.5}%`, zIndex: 4 - i }}>
            <div className="h-full" style={{ transform: "scaleX(-1)" }}>
              <div className="sp-wael relative aspect-[2/3] h-full origin-bottom" style={{ "--i": i } as CSSProperties}>
                <div
                  aria-hidden
                  className="absolute left-[27%] top-[93.5%] h-[6%] w-[46%] rounded-[50%]"
                  style={{ background: "radial-gradient(closest-side, color-mix(in oklab, var(--v2-deep) 62%, black), transparent)" }}
                />
                <img src={o.src} alt={o.alt} className="absolute inset-0 h-full w-full select-none" draggable={false} />
              </div>
            </div>
            {/* one flat name chip at his feet — not tappable, so no lip; centring is direction-neutral, hence left/translate */}
            <span className="sp-text absolute bottom-[1%] left-1/2 -translate-x-1/2 rounded-full border-2 border-[#172e5b] bg-[#fbf3e4] px-2 py-px text-[calc(7.4px*var(--ts))] font-black whitespace-nowrap text-[#172e5b]" style={{ "--i": i + 2 } as CSSProperties}>
              {o.label}
            </span>
          </li>
        ))}
      </ul>

      {/* L6 — the big dialogue above the town (END side), its tail pointing at the four of them */}
      <section
        aria-labelledby="sp-hello"
        className="sp-say absolute end-[calc(var(--gs-left)+0.5%)] top-[calc(var(--gs-top)+2%)] z-10 w-[34%] min-w-[260px]"
      >
        <div
          className="relative rounded-[24px] border-[3px] border-[#172e5b] bg-[#fbf3e4] px-5 pb-4 pt-6 text-[#172e5b] shadow-[0_6px_0_rgb(23_46_91/.45),0_18px_30px_rgb(0_0_0/.25)]"
          // a painted game piece: the town plinths' cream #fbf3e4 (tileClass) with light-theme ink #172e5b /
          // teal #036b7a as literals, so dark mode can't flip them on the cream
        >
          {/* the tail, on the START edge, pointing at the four of them */}
          <span aria-hidden className="absolute -start-[20px] bottom-[34px] size-0 border-y-[14px] border-y-transparent border-e-[20px] border-e-[#172e5b]" />
          <span aria-hidden className="absolute -start-[13px] bottom-[38.5px] size-0 border-y-[9.5px] border-y-transparent border-e-[14px] border-e-[#fbf3e4]" />
          <span className="absolute -top-3.5 start-6 rounded-full border-2 border-[#172e5b] bg-v2-cta px-3 py-0.5 text-[calc(8px*var(--ts))] font-black text-v2-on-cta">
            وائل
          </span>

          <div className="flex flex-col gap-3">
            <div className="min-w-0">
              <h1 id="sp-hello" className="sp-text text-[calc(15.5px*var(--ts))] font-black leading-[1.15]" style={{ ["--i" as string]: 1 }}>
                مرحبا بيك في{" "}
                <bdi dir="ltr" className="whitespace-nowrap text-[#036b7a]">
                  Wael Academy
                </bdi>
              </h1>
              <p className="sp-text mt-1.5 text-[calc(9.4px*var(--ts))] font-semibold leading-relaxed text-[#172e5b]/80" style={{ ["--i" as string]: 2 }}>
                التطبيق لي يعاونك تتطوّر في قرايتك، خطوة بخطوة.
              </p>
            </div>
            <Link viewTransition to={next} data-uisfx="open" className={cn(ui.cta, "sp-text self-end gap-2 px-8 text-[calc(10.5px*var(--ts))]")} style={{ ["--i" as string]: 3 }}>
              التالي
              {/* forward is to the LEFT in Arabic */}
              <ArrowLeft className="size-[1.1em]" strokeWidth={2.8} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </MobileScreen>
  )
}
