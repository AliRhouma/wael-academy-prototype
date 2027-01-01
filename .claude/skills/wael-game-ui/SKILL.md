---
name: wael-game-ui
description: The design system of the Wael Academy GAME apps — the town « مدينة وائل » in `/mobilegame` (and `/webgame`, `/map/plat`) — a city-builder look (Clash of Clans-like layout, our own art and brand) on the Wael colours. Use it before building or restyling ANY game surface, even one button: the town HUD (avatar, resource bars, Shop, « نحب نقرا », « طوّر مدينتك », calendar, recordings), the selected tower's tiles (« ادخل » / « طوّر »), the windows (profile, calendar), the side panels (study, chat), the tower rooms (وائل, his bubble, the gold buttons, the peek card), the video player, the chat, the calendar, the 3D icons made in Scenario. Triggers whenever the user says "the game", "the town", "madina", "مدينة", "HUD", "city-builder", "Clash of Clans", "CoC", "game button", "tile", "window", "panel", "tower room", "lab", "peek modal", "Scenario icon", "3D icon", or touches `src/features/map/` (GameHud, TownMapPage, TowerInside, StudyPanel, ChatPanel, ProfilePanel, CalendarPanel, GameVideoPlayer, towerDoors) or `src/features/mobilegame/`. Sibling of `wael-gamified` (the élève space's play skin — its rules 4 and 23 are the game's too) and `wael-mobile-ios` / `wael-mobile-android`; the brand itself is `wael-design-system-soft`.
---

# Wael Academy — the game UI (« مدينة وائل »)

The game apps look like a mobile city-builder: the town fills the screen, the controls live in the
corners as chunky 3D tiles, a tap opens a framed window or a panel that slides over the town, and every
icon is a glossy Pixar-style 3D object. It's our brand (navy, cream, gold, teal, lime, coral) and our
art — the layout and proportions follow the user's Clash of Clans reference screenshots, never its art.

Every rule here was a user decision in the session « Wael Academy – Madina town prototype »
(2026-12-09 → 12-11); `docs/FEATURES.md` holds the dated changelog behind each one.

## Start here, every time

1. **Read the closest built surface** (table at the end) before writing a new one, and copy its classes.
2. **Look at it:** `npm run dev` → `http://localhost:5173/mobilegame/accueil` (the town) — the phone
   frame needs a viewport ≥ 960 px wide (`1280 × 720` or `1280 × 800`); narrower shows « دوّر تلفونك ».
   `?entrer=tour-physique` opens straight inside a tower.
3. **Screenshot with interactions:** `npm run shot -- "<url>" 1280 720 out.png "(async()=>{…clicks…})()" 3500`
   then crop the phone: `magick out.png -crop 1000x500+140+92 +repage crop.png`.
4. **Then:** `npx tsc -b`, `npm run check:sounds`, update `docs/FEATURES.md` + `npm run features:html`.

## The screen

- **Landscape phone**, 926 × 428 pt (iPhone 13 Pro Max) in the frame. Sizes are CSS px at that scale;
  text is `text-[calc(Npx*var(--ts))]` (`--ts` ≈ 1.5–1.6 per platform).
- **Insets:** every edge element offsets by the frame's insets — `var(--gs-top)`, `--gs-left`,
  `--gs-right`, `--gs-bottom` (notch side 47 px on iPhone). E.g. `left: calc(var(--gs-left) + 10px)`.
- **The town is the screen:** no top bar, no title, no back, no zoom / recentre buttons, no programme
  label, no first-visit hint. Pinch / wheel zooms, drag pans. Selecting a tower never moves the camera.
- **The town has no edge** (user decision, 2026-12-12): grass in every direction, no forest border, the
  camera roams six town-widths each way and zooms out to about half the field's height (`Space.tsx`
  `GrassLayer`, an 8 × 8-tile SVG pattern aligned on the town's tiles). Towers still stand on the 36 × 36 field.
- **Never in the middle:** controls stay in the corners and edges; the middle is the town.

## Colours (light-theme literals on painted art — the town never goes dark)

| Role | Value | Use |
|---|---|---|
| Navy | `#172e5b` | every outline (2 px), text on cream, text stroke |
| Cream tile | `linear-gradient(#fffaf0, #f1e4c8)` | small HUD tiles |
| Cream sheet | `#fbf3e4` | window / panel sheets, cards' backgrounds |
| Deep teal | `#0b2d3a` | window and panel frames, dark trays |
| Veil | `#041e24` at 25 % (panels) / 45 % (windows, peek cards) | over the town behind an overlay |
| Gold | `linear-gradient(#ffe27a, #f5b301 60%)`, edge `#c98a00` | big corner buttons, primary room buttons, coins |
| Teal | `#0491a5` (`#2fc4d6` light, `#036b7a` edge) | Shop, my chat messages, selected states, links |
| Lime | `linear-gradient(#d4f36b, #8cc614 65%)` (or `#b8ff9e → #8aff6b`) | « سجّل », « قبول », « نبدا من الصفر » — one lime moment |
| Coral | `linear-gradient(#ff8a7a, #e0584a 60%)` | the window's ✕, live, put off |
| Muted text | `#586989` | secondary lines |

Each literal carries a comment naming what it is (CLAUDE.md: tokens first, a literal only with a reason).

## Buttons — flat, outlined, chunky

- **No bottom lip, ever** (rule 4 of `wael-gamified`): an even 2 px navy line all round, an optional top
  highlight `shadow-[inset_0_3px_0_rgb(255_255_255/.6)]`, and the press is `active:scale-95`. Over
  `gBtn` / `gCta` add `shadow-none active:translate-y-0 active:scale-95`.
- **Game text** on colour: white with a navy outline drawn under the fill —
  `font-black text-white [-webkit-text-stroke:3px_#172e5b] [paint-order:stroke_fill]` (2.5 px on small text).
- **Gold room button** (`goldBtn` in `TowerInside.tsx`): `h-12 min-w-40 rounded-[12px]`, gold gradient,
  outlined white label, a 3D icon at its start (`-my-2 size-9`).
- **Labels are Arabic** in the game (« ادخل », « طوّر », « رمّم », « سجّل »), never « Entrer » / « Améliorer ».

### Sizes (the reference scaled × 0.58 to the 926 pt screen)

| Element | Size | Where |
|---|---|---|
| Big corner buttons « نحب نقرا », « طوّر مدينتك » | **80 × 80**, gold, icon 54 px, label 8.4 | `GameHud` `BIG` |
| Selected tower's tiles « ادخل », « طوّر » | **64 × 64**, cream at 55 % + `backdrop-blur-sm`, icon 42, label 7.6, no tag | `TownMapPage` `ActionTile` |
| Avatar (level on a 3D star at its corner) | 60 | top left |
| Chat | 60 (`size="lg"`) | under the trophy |
| Shop | 60 × 60, teal | right edge, vertically centred |
| Trophy | 48 (`sm`) | under the avatar |
| Calendar, recordings | 44 (`xs`) in a dark tray `#0b2d3a/85` with a divider | beside « نحب نقرا » |
| Resource bars (coins, points) | 176 × 28 bar, 3D icon 40 overlapping its end | top right |

The selected tower shows its **name and level in outlined game text** above its tiles
(« برج رياضيات (المستوى 1) »), no pill, no card.

## Corners — fixed in every language (rule 23 of `wael-gamified`)

- **Back** is ALWAYS at the top LEFT with `ChevronLeft`; **✕** is ALWAYS at the top RIGHT — Arabic too.
  Put them in a `dir="ltr"` row (or position with `left` / `right`), never `start` / `end`.
- Tab rows that share a bar with a ✕ start from the LEFT; the ✕ takes `ml-auto`.
- No status chips (name, level, coefficient) beside a back button.
- In a thread / sub-view the title sits right after the back arrow, on the LEFT.

## Overlays — three kinds

1. **Side panel** (`StudyPanel`, `ChatPanel`): slides in from the LEFT over the town
   (`slide-in-from-left-8 fade-in-0 duration-200`), deep-teal frame `#0b2d3a` with 10 px padding all
   round, folder tabs on top, a cream sheet `rounded-[16px] rounded-tl-none` under the active tab, the
   town visible on the right (a tap there closes). Study panel width `calc(100% − var(--gs-right) − 206px)`
   (stops before the resource bars); chat `min(54%, 470px)`.
2. **Window** (`ProfilePanel`, `CalendarPanel`): centred, `max-w-[760–800px] max-h-[400–410px]`,
   `rounded-[20px]` deep-teal frame, folder tabs on top-left, a **coral ✕ tile** (`size-10`) top right,
   a cream sheet `rounded-[14px] rounded-tl-none`; veil 45 %; `zoom-in-95 fade-in-0`.
3. **Peek card** (`PeekModal` in `TowerInside`): a white card `rounded-[22px]` with وائل
   (`wael_peek.webp`, 118 px, cut line at 90.6 % of its height) peeking over its top edge, title + 3D
   icon, ✕ top right; rises in (`slide-in-from-bottom-6 zoom-in-95`). Lists inside stagger in (40 ms).

**Folder tab** (`TabButton`, exported from `StudyPanel`): `h-11` (active `h-12`, joins the sheet),
`rounded-t-[12px] border-2 border-b-0`, a 3D icon `size-8` + label; idle `#1d4a57`, active cream.

## Tower rooms (`TowerInside` → `LabRoom`)

- Each tower opens on **its own Scenario room** `src/assets/towers-inside/lab_<key>.webp`; a chapter may
  have its own `chapter_<slug>.webp` (« Le condensateur » → `chapter_condensateur`), else the lab.
  Rooms are anchored `object-cover object-bottom` (the crop eats the ceiling, never the floor).
- **وائل** stands on the lit floor facing the camera (`pose="wave"`), `h-[66%]`,
  `bottom: calc(var(--gs-bottom) + 76px)` — clear of the buttons.
- **His bubble** (`WaelDialogue tail="right" large`) on HIS LEFT, a little under his raised hand:
  `right-[calc(50%+80px)] top-[calc(var(--gs-top)+7rem)] w-[24%]`, three short lines; `heading` names
  the chapter in bold.
- **Buttons** under him, centred: lobby « دروس » · « امتحانات » (gold); chapter « فيديوهات » · « PDF »
  (gold) + « نبدا من الصفر » (lime).
- **Flow:** دروس → **sky transition** (`CloudGate`: clouds close ≈ 0.8 s, the view swaps, they part) → the
  **hall of doors** (`DoorsHall`) → sky transition → the chapter room → peek cards for videos / PDF.
- **Hall of doors:** the tower's wall + door (`assets/chapters/wall_<key>.webp`, `door_<key>.webp`), one door per
  chapter, its name in وائل's bubble container (cream, saffron edge `#f2b53c`, indigo base; 58 % of the door's width, three text
  sizes by length), its 3D icon in the porthole (`chapterIcon(name, tower)`; style ref `asset_dZRvhVyPuXz9tRBmYsEDJrQ1`; a new icon
  needs a rule in its tower's `RULES` + its webp, made 4 per 2 × 2 sheet, plinth in the tower's colour; none = the subject's badge).
  Chapters come from the programme: edit `scripts/seed-programme-chapters.py`, never `chapters.json` by hand; titles ≤ 60 characters, number on the keystone; first
  chapter on the right, the row scrolls sideways; وائل on the left never catches a tap. No entrance animation:
  the doors already stand there when the clouds part.
- Back walks up one level.

## A chapter's journey — « نبدا من الصفر » (`journey/`)

- **A journey is data** (`journey/content.ts`, `JOURNEYS` by the chapter's programme name): 5 stages × 4 tasks — `video → quiz → exercice → defi`. A new chapter is a new entry, never a new screen. No journey written → وائل says it's being prepared; never filler questions.
- **Flow** (`Journey.tsx`): hello (what you'll learn) → count (what it takes) → list → road → end. One idea and one lime button per step. Coming back lands on the road, at the task you left.
- **The road** (`JourneyPath.tsx`): placed in the island art's units (1200 × 675). The five islands share ONE path, so `PLAZA` serves them all; a new island must be an edit of `island_1` with the path, plazas and framing unchanged. Right → left. وائل stands on the current plaza and walks (`walk_1..4`, facing left) when a task is done; the view follows, a little ahead of him.
- **States:** done = lime plaza + tick + stars · now = gold plaza, breathing ring, hopping icon, and the bottom card with the only lime button · locked = grey + 3D padlock (tap → shake, `blocked`, وائل's line).
- **Tasks** (`TaskFrame`): وائل on the left reacts, the work is on a cream sheet on the right. A wrong answer explains at once, costs a star, and the question comes back; after two wrong tries an exercise can show its method.
- **Rewards:** points to the HUD (`journeyStore.ts`), 200 coins per chest to the town's purse. Interface in derja, sciences in French.
- Demo: `?entrer=tour-physique&etape=n` (n tasks already done).

## Video player (`GameVideoPlayer`)

The video on the LEFT, as big as fits (`[container-type:size]`, width `min(100cqw, 100cqh * 16 / 9)`),
nothing under it; on the RIGHT a cream playlist (`w-[36%] max-w-[320px]`) that scrolls — thumbnail, title,
« n · درس / تمرين مصلّح », the one playing teal-marked « يتعرض توّا » and kept in view. Back top left.

## Chat (`ChatPanel`)

- Tabs « الإدارة » · « المجموعات » · « الأساتذة »; plain text messages only (no reactions, cards, system lines).
- **Messages like a messaging app:** mine on the RIGHT (teal, `rounded-br-[4px]`), others on the LEFT
  (white, avatar beside, `rounded-bl-[4px]`); the time « 14:05 » inside the bubble at its bottom LEFT;
  in a group the sender's name tops their bubble in their colour; no badges, no « قبل x س ».
- **Lists:** a whole card is the button (no « ادخل »). Groups: icon, name, last line « name: text », time
  (clock today, « البارح », else « dd/mm »), unread = teal count badge + bold time and line, cleared on
  open. Teachers: name + subject only. Links are refused in messages.

## Study rooms (`room/RoomLayer`)

- HUD button under the chat (60 px; beside it when the stage is ≤ 400 px high), a lime dot while a room is still open.
- `RoomLobby`: two cream cards, make (lime) / join by code (gold), friends' open rooms under them. Then `CloudGate`.
- `StudyRoom`: full screen on the Scenario clubhouse `assets/room/bg.webp`; three columns: members and voice
  (150 px), the shared document, chat (216 px, can be hidden so the page grows). Someone speaking = lime ring.
  Back keeps the room; the coral door leaves it. Shared looks in `room/ui.ts` (gold, lime, cream, coral).
- Pages and ink share one 1000 × 1414 sheet (`SharedPage`); undo takes back only the student's own stroke.
- Friends are simulated in `useFriends`; documents are listed in `roomDocs.tsx`.

## The space entrance (`mobilegame/SpaceGate`)

The first launch's level choice, asked as a flight and never as a panel of tiles: galaxies → planets → section moons.
- You fly INTO what you tapped: the old layer grows around that point and fades, the next rises from it; back reverses it
  (`space.css`). Only transform / opacity move; reduced motion fades.
- The art is the button; its name sits under it on a small cream sign. Art in `assets/space/` (`planet_<mark>.webp`,
  same size and camera in every file: a new level = one more render in that style).
- Sizes follow the screen with container units (`cqh`), not the window: the phone frames are smaller than it.

## Calendar (`CalendarPanel`)

The whole **week on one screen** (user decisions, 2026-12-12: the month grid was too complex; the week must
show every séance at once). « هالأسبوع · 7 – 13 ديسمبر », week arrows on the left, then seven columns Monday
(right) → Sunday: weekday + date (today « اليوم », navy disc, its column ringed), then each séance as a small
tile — tower + start time, then the matière with a SIGN beside it instead of words (a pulsing red dot = on air,
a gold ▶ = the replay is up; « تأجّلت » stays a chip), nothing under the week (no count, no legend);
coming = navy outline, live = coral, over = faded, put off = struck coral. A tap opens the replay if it's up,
else the séance's page. Empty day « — ». No month grid, no view switch, no cut-off text.

## 3D icons — Scenario

- Model `model_google-gemini-nano-banana-3`, team `team_6UGvCDCCkRqu74v8x5Haidbz`, project
  `proj_aGRGbgKFtswZaLU9yzGmmTTA`; style reference: the Wael coin `asset_TDX7XSVqRWwgmnDSYTjGYmDg`
  (rooms: the physics lab `asset_dD6yaftupMnhHp2b3QR89zua`); `aspectRatio 1:1`, `resolution 1K`,
  `background transparent` (rooms 16:9, 2K, no background). Max 10 jobs at once.
- Prompt shape: « A single game UI icon for '<meaning>': <chunky 3D object, our colours>, a small gold
  sparkle. Pixar-style 3D render, soft clay-like shapes, glossy, rounded chunky forms, warm soft top-left
  light, gentle ambient occlusion, same render style and finish as the reference gold coin. Slight
  three-quarter view, centered, filling the frame. No text, no letters, no numbers, no ground shadow,
  isolated on a fully transparent background. » No weapons (no swords).
- Post: `magick in.png -trim +repage -resize 256x256 -background none -gravity center -extent 256x256
  -quality 90 src/assets/hud/<name>.webp`. Scenario UI art (bubbles, panels) is shown whole — never 9-sliced.

## Sound

Every tap has a cue (`data-uisfx` or `sfx()`, `docs/sound-effects.md`): open / close / back / select /
toggle-on / send / play / success / blocked / swipe. Not both for one click.

## Shop = the Wael books (`books/BooksPanel`, `books/books.ts`)

- The HUD's **Shop** sells the **Wael books** of waeldocuments.com (all of « nos-livres », regenerated with
  `scripts/waelbooks/build.py` from the site's store API). Same window frame as the build window; tabs « كتب وائل »
  · « السلة · n » · « كتبي ».
- Years down the start side (short names « السادسة » … « الباكالوريا », « إعادة التوجيه », a dot on the
  student's own year, opened first); a year with sections opens them UNDER it as a dropdown list (chevron, teal
  for the current one) — never as chips over the books. A 4-column grid: the subject's **Scenario 3D book**
  (`src/assets/books/<subject>.webp`, 18, coin style ref, `-trim -resize 320 -extent 320`) on the soft sky, the
  title (`dir="auto"`, 2 lines), the price « 27,5 د.ت » (old one struck), « ×n » when in the bag. NO code pill
  and NO kind ribbon (user decision 2026-12-15); no subject / print tags on the book page either.
- Several copies: « زيد للسلة » (gold) becomes a − n + counter (white −, lime +); the bag counts copies.
  One 3D book per SUBJECT, never per book; the real cover and pages are the site's images.
- A book (user decisions 2026-12-15): the big page on the start side (cover first, « صفحة 4 / 11 »), then the
  subject chip, title, « لـ: … », ALL the pages as thumbnails in at most two rows (≤ 58 px, never a side scroll;
  gold ring on the shown one), price, gold « زيد للسلة » (lime « في السلة » once in). No « تصفّح الصفحات » button,
  no code or kind chips on this page. A thumbnail swaps the big page; a tap on the big page opens the viewer
  (deep-teal sheet, next on the LEFT, swipe, thumbnail strip, tap to zoom and scroll).

## Build mode — « طوّر مدينتك » (`ShopPanel`, `townDecor.ts`, `Decor.tsx`)

- « طوّر مدينتك » opens the build window (it used to upgrade the selected tower; that is the tower's own « طوّر »).
- **Build window** = a framed window (as the calendar): tabs « الطرقات » · « الأسوار » · « الزينة », the coins in a white
  pill at the top of the sheet, a 5-column grid of cards (item on the soft sky `#cfeef5 → #f3fbf0`, name, coin +
  price, « للخانة » for tile-laid items, « ×N » built, dimmed « ما يكفيش » when short).
- **« عصري » tab:** the modern / smart town's 12 decorations (planter, modern lamp, bikes, recycling bins, bus
  stop, fountain, car, smart pole, solar tree, EV charger, delivery robot, wind turbine) — Scenario props made
  like the others (style ref `asset_MuUZ6tEU4dKQCgXrMRbGLYdm`, 1:1 transparent, `fit.py prop <name>`).
- **« تصاميم » tab (`townDesigns.ts`):** ready-made designs drawn AROUND the student's towers (moved or not), so
  they always fit. KEEP THEM SIMPLE (the user found the first, busy version too complex): a paved forecourt round
  each tower and grass between them, ONE ring road with four short exits, one decoration every 4 tiles along the
  ring (two kinds taking turns), a landmark each side of the two front exits, a piece at each outer corner, an
  optional wall (gates at the exits). A design is a `Style` (materials only) — a new design = a new entry in
  `TOWN_DESIGNS`. Designs: medina, garden, village, modern, smart, empty. A tap = `replaceAll` (everything built
  paid back first); what it lays stays movable and removable.
- **Build mode** (after a pick): the HUD hides, a cream bar sits bottom centre — the item, a one-line how-to, the
  coins, an eraser toggle (coral when on), the teal shop button, lime « تمّ ». The finger lays instead of panning.
- **Laying (tap places, drag looks around):** in build mode a TAP places — one decoration, or one road / path /
  wall / hedge / fence tile — and a plain drag pans the town to look for a spot. A drag that STARTS on a tile of
  the item being built extends its row from there (`buildGrab`): the row is locked to the grid axis it leaves
  along (straight along the screen's diagonals), fills every tile between (no gaps on a fast drag) and turns a
  corner when the finger pulls 2 tiles sideways; a screen-horizontal drag can only be a zigzag (diagonal grid, as
  in Clash of Clans). The eraser: a tap, or a drag starting on something built. One item per tile; a tile under a
  tower, already used or unpaid is refused (red ghost, `invalid-drop` / `blocked`).
- **Gestures outside build mode (tested 2026-12-15, keep them):** a drag that starts on anything NOT picked —
  grass, a tower, a decoration, a road — pans the town (after a design the town is full of decorations: grabbing
  them on press froze the camera). A TAP picks a decoration / tile (DecorBar) or a tower; only what is picked is
  carried by a drag. A carried decoration moves by the tiles the finger travelled from where it PRESSED (`fx/fy`):
  a tall sprite is pressed above its own tile, so measuring from its tile made a plain tap move it. Towers can
  stand on roads and paving (not on walls or decorations), or a designed town would lock them in place. Pointer
  moves set state only when the tile or verdict changes, and `TownMap` is memoised, so a drag doesn't redraw
  the whole town on every move.
- **Art walls, hedges and fences (the Clash of Clans logic):** each is 4 Scenario pieces in `src/assets/town/`,
  `<kind>_post` (the wall's is `wall_pillar`), `<kind>_end`, `<kind>_link_se` (↘, +gx) and `<kind>_link_sw`
  (↙, +gy), set in `ART` in `Decor.tsx` (size `w`, proportions `ar`, `foot`, `lift`). Every tile draws its post,
  then one link toward its +gx and +gy neighbours (so each gap gets one link, corners and crossings come free);
  a tile with ≤ 1 neighbour (row end, lone piece) uses the end post (lantern on the rampart and the fence,
  bougainvillea on the hedge). Pictures keep their proportions. A new line style = the same 4 pieces: make the
  post first, then the other 3 with the post as the reference image; links hide their ends behind the posts.

## Built surfaces to copy

| Need | Copy |
|---|---|
| A HUD tile or corner button | `src/features/map/GameHud.tsx` (`IconSquare`, `BigButton`, `ResourceBar`) |
| Actions for a selected building | `src/features/map/TownMapPage.tsx` (`TowerActions`, `ActionTile`) |
| A panel sliding over the town | `src/features/map/StudyPanel.tsx`, `ChatPanel.tsx` |
| A framed window with tabs | `src/features/map/ProfilePanel.tsx`, `CalendarPanel.tsx` |
| A room, its buttons, a peek card | `src/features/map/TowerInside.tsx` (`LabRoom`, `PeekModal`), `towerDoors.tsx` (`WaelDialogue`) |
| A media screen | `src/features/map/GameVideoPlayer.tsx` |
| A shop window, a build bar | `src/features/map/ShopPanel.tsx`, `TownMapPage.tsx` (`BuildBar`) |

## Before calling a game surface done

- [ ] Flat buttons (no lip), 2 px navy outlines, outlined white text on colour, Arabic labels.
- [ ] Sizes from the table; the corner buttons and the reference's proportions kept.
- [ ] Back top LEFT, ✕ top RIGHT; tabs from the left.
- [ ] Insets via `--gs-*`; nothing in the middle of the town.
- [ ] Icons are Scenario 3D in the coin's style; no lucide glyph where a 3D icon is expected.
- [ ] A cue on every tap; `npx tsc -b` and `npm run check:sounds` pass; checked at 1280 × 720.
- [ ] `docs/FEATURES.md` changelog line + `npm run features:html`.
