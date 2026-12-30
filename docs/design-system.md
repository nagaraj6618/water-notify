# Design system

The visual/animation rules for this app. The hard requirement behind all of
it: it must read as a hand-made love note, never as a generic "AI-generated
app." If a change is tempted to reach for a purple gradient, a glass card, or
an emoji as the actual artwork — it's against the brief; see "What to avoid."

## Palette

Defined as CSS custom properties in `src/renderer/popup/popup.css` (`:root`).
Reuse these variables — don't hardcode hex values in new styles.

| Variable | Hex | Role |
|---|---|---|
| `--cream` | `#FFF8F0` | Bubble background |
| `--cream-soft` | `#FFF1E6` | Cat head fill |
| `--tan` | `#F6DCC5` | Cat body/tail/paws fill |
| `--rose` | `#E8B4B8` | Hearts, blush |
| `--rose-light` | `#F3C9C2` | Bubble border, ear-inner, button border |
| `--terracotta` | `#D4846B` | Ears, nose, primary button, tray icon |
| `--plum` | `#4A3540` | All text, eyes, outlines |
| `--water-accent` | `#BFE1E6` | The one deliberate "water" color cue — only used on the mug's water-line squiggle, nowhere else |
| `--gold` | `#E3A857` | Sparkles |

## Typography

Two fonts, both self-hosted under `assets/fonts/` (SIL OFL 1.1 — see the
`OFL-*.txt` files next to them), loaded via local `@font-face` in
`popup.css`. **Never** add a Google Fonts (or other CDN) `<link>` — the
app's CSP blocks it anyway, and self-hosting was a deliberate requirement,
not an oversight.

- **Quicksand** (variable font, weights 300–700) — the UI typeface: buttons,
  any future settings-panel labels. Soft, rounded, friendly, not a default
  system font.
- **Caveat** (variable font, weights 400–700) — the message typeface, used
  only for `#message` inside the speech bubble. Handwritten-script feel, so
  the reminder text itself reads like a note she wrote, not an app string.

If a new font is ever added: download the actual static or variable font
file and its OFL license into `assets/fonts/`, reference it with a relative
`url()` in `popup.css`, and do not call out to a CDN at runtime.

## What to avoid

These are the specific "looks like AI/generic SaaS" tells this project is
explicitly steering away from. If a review turns any of these up, fix it:

- Purple/blue gradients.
- Glassmorphism (frosted/blurred translucent cards).
- Emoji used as the actual artwork (a glyph inside button text as a small
  accent is the one exception already in use — see the water-drop icon on
  "I drank it", which is a hand-drawn inline SVG, not an emoji character).
- Generic rounded-corner "SaaS dashboard" card styling.
- Mismatched stock Lottie/animation packs (inconsistent line weight, style,
  or proportions between states).

## Mascot: the cat

Hand-drawn as inline SVG in `src/renderer/popup/index.html` (`#cat-art`),
styled entirely through CSS classes in `popup.css` — no external image or
animation-library asset. Anatomy, as separate SVG groups/elements so each
can be styled and animated independently:

- `cat-shadow` — grounding ellipse under the cat (depth cue on an otherwise
  flat/transparent background).
- `cat-tail`, `cat-body`, `cat-paws` — filled with `--tan`.
- `cat-mug`, `mug-handle`, `mug-water` — the one on-theme prop: the cat holds
  a little mug, tying the character directly to "drink water" rather than
  relying on generic hearts alone. `mug-water` is the only place
  `--water-accent` appears.
- `cat-head` group — `ear` / `ear-inner` (two-tone ears), `head-shape`,
  `blush`, `eyes`, `whiskers`, `nose`, `mouth`.
- `sparkles` group (`s1`/`s2`/`s3`) — hidden (`opacity: 0`) outside the
  `happy` state; see "Animation states" below.

**If the mascot is ever swapped** (per the plan's fallback: a licensed
illustrator pack instead of hand-built SVG), keep the same four states and
the same `Mascot.create({ stageEl, signalEl })` contract described in
`architecture.md` — nothing in `popup.js` or the IPC layer should need to
change, only `index.html`'s markup and `popup.css`'s rules for it.

## Animation states

Driven by `mascot.js` (state machine) + `popup.css` (the actual keyframes).
One state class on `#stage` at a time: `state-enter`, `state-idle`,
`state-happy`, `state-leave`.

| State | Cat (`#cat-art`) | Bubble | Sparkles | Duration (cat, = the "done" signal) |
|---|---|---|---|---|
| `enter` | slides up from +50px / scale 0.8 → settles, slight overshoot | fades in, 0.1s after the cat starts | — | 0.55s |
| `idle` | eyes blink on a loop (`blink`, ~4.4s cycle), tail sways (`tail-sway`, ~2.8s cycle) | static | — | looping, no "done" |
| `happy` | bounces twice (`cat-bounce`) | static | pop in/up/fade, staggered 0 / 0.15s / 0.3s | 1.2s |
| `leave` | slides down +60px, scales to 0.85, fades | fades + drops 10px | — | 0.45s |

Rules to keep this consistent when touching it:

- Every state needs a real CSS `animation` on `#cat-art` with a non-zero
  duration — `mascot.js` listens for `#cat-art`'s `animationend` to know the
  state finished (see `architecture.md` → "Mascot state machine"). A state
  with no animation on `#cat-art` will never call `onDone`.
- Keep motion gentle/floaty (ease-out-ish, slight overshoot on enter) — fast
  linear snaps read as "app transition," not "cute character."
- `transform-box: fill-box` is used on SVG children (`.eye`, `.cat-tail`,
  `.sparkle`) so `transform-origin` is relative to each shape's own bounding
  box rather than the whole SVG viewport — needed for the blink/sway/sparkle
  transforms to pivot correctly.

## Components

- **Speech bubble** (`.bubble` + `.bubble-tail`): cream background,
  `--rose-light` border, asymmetric border-radius (`18px 18px 18px 6px`) with
  a small rotated square as the tail, so it reads as a hand-drawn speech
  bubble rather than a generic tooltip. Message text is always Caveat, 18px.
- **Buttons** (`.btn-primary`, `.btn-secondary`): fully rounded
  (`border-radius: 999px`), no icon-less emoji — see the inline SVG
  water-drop (`.btn-icon`) on the primary button. Primary is solid
  terracotta; secondary is outline-only (`--rose-light` border, transparent
  fill) so it visually reads as the lower-emphasis choice.
- **Hearts** (`.heart`): ambient decoration, not tied to the state machine —
  they float continuously regardless of `enter`/`idle`/`happy`/`leave`, at
  low opacity (0.35 max), so they read as atmosphere, not an active UI
  element.

## Mood variants (snooze escalation) — built

When she clicks **"Remind me in N min"** instead of **"I drank it"**, the
cat's `leave` animation reflects how many times in a row she's snoozed
*this* reminder, so repeated snoozing has a visible (but still cute, never
genuinely upset) reaction. Three mood levels, capped at the third:

| Snooze # (this reminder) | Mood | Look |
|---|---|---|
| 1st | **Sad** | Eyebrows angle down, mouth is a small downward curve, ears droop (22°), tail hangs low (24°) instead of its usual sway. No tears — keep it wistful, not crying. Holds for ~2.1s (slow double head-droop) before leaving. |
| 2nd | **Pouty** | Paws swap from resting-on-mug to crossed-over-chest, cheeks puff (1.4×), mouth flattens to a pout line, ears flatten further than sad (34°). Holds for ~2.1s (a side-to-side "huff" shake) before leaving. |
| 3rd and beyond | **Angry** *(stays cute, not genuinely upset — see decision below)* | Same crossed paws/puffed cheeks as pouty, eyebrows sharply angled inward (classic "grumpy cat" V-shape), two tiny curled steam-puff shapes near the head (reused `.sparkle`-style pop-in, but a different color — rose, not gold — so it never reads as the happy sparkles), mouth a short firm line. Capped here — doesn't escalate further on a 4th+ snooze. Holds for ~2.4s — a faster, bigger shake plus a slight scale-pulse, the longest and most visibly intense of the three — before leaving. |

Each mood's hold duration was deliberately tuned up from an earlier first pass (it was a flat 0.45s for all three, same as the neutral "drank it" leave) — that was too quick to actually register which mood was showing. The "intensity" (ear/brow angle, shake amplitude, hold length) also escalates sad → pouty → angry on purpose, not just the pose — see the `cat-leave-sad` / `-pouty` / `-angry` keyframes in `popup.css`.

Implementation:

- New SVG pieces in `#cat-art` (`index.html`): an `.eyebrows` group (sad and
  angry variants, both `opacity: 0` by default), a `.cat-paws-crossed` group
  (swapped in for `.cat-paws` + `.cat-mug` in pouty/angry), a `.mouths`
  group with `.mouth-neutral`/`.mouth-sad`/`.mouth-pouty`/`.mouth-angry`
  (exactly one visible at a time, controlled by `popup.css`), and a
  `.steam-puffs` group (angry only, same opacity-0-by-default + pop-in
  treatment as `.sparkle`, different color so the two never look alike).
- The mood only applies to the **leave** animation that plays right after a
  "later" click — `enter`/`idle`/`happy` are unaffected. It's a mood
  *variant of* `leave`, not a 5th top-level state:
  `mascot.leave(onDone, mood)` where `mood` is `undefined | 'sad' | 'pouty'
  | 'angry'`, applied as an extra class (`mood-sad`, `mood-pouty`,
  `mood-angry`) alongside `state-leave` on `#stage`. `#cat-art`'s `leave`
  animation duration/signal stays the same regardless of mood — only the
  pose/face differs (see `popup.css`'s `#stage.mood-*` rules).
- **Where the snooze count lives:** `popup-window.js` (main process) —
  `getSnoozeCount()` / `setSnoozeCount()`. `index.js`'s `popup:action`
  handler increments it on `'later'`, resets it to 0 on `'drank'`. Sent to
  the renderer as `snoozeCount` in the `popup:play-enter` payload (see
  `architecture.md`); `popup.js` maps it to a mood (0→sad, 1→pouty, 2+→angry)
  only at the moment she clicks "later" again. If Phase 3's `scheduler.js`
  rewrite takes over full reminder state, this counter should move there and
  `popup-window.js` should stop owning it.
- Mood resets to neutral only when she clicks **"I drank it"** — consecutive
  snoozed reminders keep escalating (sad → pouty → angry) rather than each
  new hourly reminder starting fresh. This was a deliberate choice: the
  "annoyance" is about her ignoring *this* nudge repeatedly, not about
  unrelated past reminders.

## Content (not yet wired up)

Per the plan, love messages and her nickname belong in their own file
(`src/main/messages.js`, not yet built — see `roadmap.md` Phase 2), kept
separate from `settings-store.js` so she never sees the whole message list
at once in a settings UI. When that file exists, this doc should gain a
short "message-writing guidelines" section (tone, length limit so text fits
the bubble without wrapping awkwardly, language).
