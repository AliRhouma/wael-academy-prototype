import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"
import frame from "@/assets/ui/dialog_frame.webp"

/**
 * وائل's speech bubble — a 3D game object made in Scenario, rendered in the
 * town's own style (soft glossy clay, rounded bevel, warm light): a white
 * pill in a chunky glossy teal rim with a lime inner line, study props on its
 * corners (a lit bulb, a graduation cap with a lime tassel, lime sparkles) and
 * its tail at the bottom-left, so it opens above-right of his head and the
 * tail comes down to his mouth. `flip` mirrors the art (tail bottom-right)
 * for when he stands to its right.
 *
 * The art is shown WHOLE, scaled evenly at its own proportions — never cut or
 * stretched (a 9-slice broke the pill's round ends into visible seams). The
 * text sits in the white face, measured on the render; the caller gives the
 * bubble a width, its height follows. A new bubble design = a new render.
 *
 * Source (src/assets/ui/dialog_frame.webp, 2247 × 1366): the white face spans
 * 15–74 % of the height; the round ends leave the middle 80 % of the width for
 * text; the tail's tip is 22 % in from the left, on the bottom edge.
 */
export const DIALOG_RATIO = 2247 / 1366
/** Where the tail's tip is, as a share of the bubble's width from its tail-side edge (on its bottom edge). */
export const DIALOG_TIP = 495 / 2247
/** The text area inside the white face, in % of the bubble (top · side · bottom). */
const FACE = { top: 19, side: 10, bottom: 30 }

export function GameDialog({ flip = false, className, style, children }: { flip?: boolean; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className={cn("relative w-full text-[#172e5b]", className)} style={{ aspectRatio: `${DIALOG_RATIO}`, ...style }}>
      {/* the render, whole (its text is the light-theme ink as a literal: the white face never flips colour) */}
      <img
        src={frame}
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 h-full w-full select-none"
        style={{ transform: flip ? "scaleX(-1)" : undefined }}
      />
      <div
        className="absolute flex flex-col justify-center overflow-hidden"
        style={{ top: `${FACE.top}%`, bottom: `${FACE.bottom}%`, left: `${FACE.side}%`, right: `${FACE.side}%` }}
      >
        {children}
      </div>
    </div>
  )
}
