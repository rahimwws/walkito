# The v3 kit

The pieces the v3 onboarding and the v3 paywall are built from. Each is a
folder with an `index.ts`; import through it:

```tsx
import { V3Button } from '@/shared/ui/v3/button';
import { V3OptionCard, toggleOption } from '@/shared/ui/v3/option-card';
import { V3Progress } from '@/shared/ui/v3/progress';
import { V3Body, V3Header, V3Screen } from '@/shared/ui/v3/screen';
import { V3StepTransition } from '@/shared/ui/v3/step-transition';
```

Part 2, each in its own folder, each with the logic that can be wrong in a
pure tested file beside it:

| Piece | What it is |
|---|---|
| `V3Display` (`display`) | A giving screen's headline, 40/44 heavy, three lines then 34; one part lit in violet from ONE catalogue sentence, `[like this]` (`splitMarked`). Never two keys joined. |
| `V3MascotStage` (`mascot-stage`) | The mascot on a disc of a pastel's deep shade, or straight on a tint, with a bubble (`V3Bubble`) and the ask then answer beat: `ref.react({ rig, line }, then)` changes pose, replaces the line and calls back after the hold (`beat.ts`). A change of `rig` prop is the same change without the callback. Never on white. |
| `V3Screen tint` (`screen`) | A giving screen's gradient (deep at the top, pastel at 25%, page by 50%); give the tint of the step that is shown and it fades over the last. |
| `V3Scale` (`scale`) | 0 to 10, one adjustable element, a haptic tick per number, a callback per value; ink at every value. |
| `V3Chips` (`chips`) | Two to four short answers in a row, a pill sliding under the chosen one. |
| `V3NumberRoll`, `useV3NumberRoll` (`number-roll`) | A number counting up in 700 ms; the hook for a number inside a sentence. |
| `V3Ring` (`ring`) | A ring following a 0 to 1 progress with the percentage rolling inside. |
| `V3Confetti` (`confetti`) | One burst, 40 pieces, 1.2 s, then nothing; nothing under Reduce Motion. `count`, `originX`, `originY` and `reach` make it a small burst round one thing (the trophy). |
| `V3StatementCard` (`statement-card`) | A first-person statement, an optional picture, two equal buttons; the card leaves towards its answer. |
| `V3StatCard` (`stat-card`) | A fact: picture, the figure, a sentence, a source chip and a link. |
| `V3Banner` (`banner`) | The mock notification with the app's icon, dropping in with copies fanned behind it. |
| `V3PlanCard` (`plan-card`) | Her plan card: title, four stamp slots, rows (a row's `mark` is a tick, or the ring that becomes one). A `landing` stamp comes down after `landingDelay` ms. What is on it comes from her answers: in the onboarding, `useV3PlanCard(answers, stage)` (`pages/onboarding/v3/ui/use-plan-card`, rows in `model/plan-card`). The stamp's haptic and announcement are the header node's, not the card's. |
| `V3Progress` (`progress`) | A bar, or with `chapters` the path (spec D3): a short bar per chapter ending in the chapter's stamp node, which lands 420 ms after its bar fills (pop, success haptic, `stampLabel` announced). |
| `V3Leg`, `V3Footprint`, `LEG_LANDMARKS` (`drawings`) | The leg with its nine landmarks in the drawing's 342 x 208 box (`landmarkAt` scales and mirrors them), and a footprint. |
| `useV3AutoAdvance` (`auto-advance`) | A single choice moves on by itself 600 ms after the tap; a tap on the chosen answer goes now; any number of answers and a screen reader keep their Continue. |

All of it is on one page in development: `walkito.dev://?v3Gallery`
(`pages/v3-gallery`, `app/v3-gallery.tsx`, which sends a release build to Home).

Rules every piece follows:

- **Look from `@/shared/config` (`v3.ts`) only.** `v3Palette`, `v3Pastels`,
  `v3Type`, `v3Fonts`, `v3Radius`, `v3Space`, `v3Size`, `v3Motion`,
  `v3MaxScale`. No hex, size or duration written in a component, so a retune
  is one file. v3 is light only; the pages hold the appearance light
  (`useHoldLight`).
- **Reduce Motion.** Moves become fades (`useReducedMotion`, or
  `ReduceMotion.System` on the animation).
- **Dynamic Type.** Text takes a `maxFontSizeMultiplier` from `v3MaxScale`
  by role; rows grow with their words and the body scrolls.
- **No endless animation** on a screen that is not the one in front.
- **Words come from the caller**, already translated (`useT`). A kit piece
  holds no copy.

## Adding a piece

1. `src/shared/ui/v3/<name>/<name>.tsx` and `index.ts` exporting it and its
   props type. Name the component `V3<Name>`.
2. Put every new colour, size or timing in `src/shared/config/v3.ts` (and
   export it from `src/shared/config/index.ts` if it is a new table).
3. Logic that can be wrong goes in a pure file beside it with a test
   (`option-card/select.ts` is the pattern).
