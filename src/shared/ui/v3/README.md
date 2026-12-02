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
