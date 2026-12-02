import { useCallback, useRef } from 'react';

import { v3Motion } from '@/shared/config';
import { useV3AutoAdvance } from '@/shared/ui/v3/auto-advance';
import type { V3MascotReply, V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';

/**
 * The answer beat of a single choice (spec B5): a tap takes the answer, the
 * mascot changes pose and says its reply in the bubble, and the screen moves
 * on `replyAdvance` later; a tap on the answer already chosen moves on now.
 * With a screen reader nothing moves by itself: the reply is announced and
 * the screen keeps its Continue button (`screenReader`).
 *
 * `stage` goes to `V3Ask`; `pick(chosen, reply, then)` is what an answer's
 * press calls, with `then` the move on (`() => next()`).
 */
export function useV3AskReply() {
  const stage = useRef<V3MascotStageHandle>(null);
  const advance = useV3AutoAdvance();

  const pick = useCallback(
    (reply: V3MascotReply, then: () => void, alreadyChosen = false) => {
      if (alreadyChosen) {
        advance.cancel();
        then();
        return;
      }
      stage.current?.react(reply);
      if (!advance.screenReader) advance.schedule(then, reply.ms ?? v3Motion.timing.replyAdvance);
    },
    [advance],
  );

  return { stage, screenReader: advance.screenReader, pick, cancel: advance.cancel };
}
