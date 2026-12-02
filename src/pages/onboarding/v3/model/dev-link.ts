import type { V3Answer } from './steps';

/**
 * Development links, read the way the classic page reads its own:
 *
 *   walkito.dev://?onboardingStep=<key>            jump to that step
 *   …&answers=pain:heel,side:left,name:=Anna       with these answers first
 *
 * An answer is `key:value`: a choice by its value, several joined with `+`
 * (`safety:calf+numb`), a bare string after `=` (`name:=Anna`,
 * `morningPain:=7`, `wake:=390`). So a screen that depends on earlier ones
 * can be reached on the simulator without tapping through them.
 */
export type V3DevLink = {
  step: string | null;
  answers: Record<string, V3Answer> | null;
};

export function parseDevLink(url: string | null | undefined): V3DevLink {
  const given = url?.match(/[?&]answers=([\w:,=+-]+)/)?.[1];
  const answers =
    given == null
      ? null
      : Object.fromEntries(
          given
            .split(',')
            .filter((pair) => pair.includes(':'))
            .map((pair): [string, V3Answer] => {
              const cut = pair.indexOf(':');
              const value = pair.slice(cut + 1);
              return [pair.slice(0, cut), value.startsWith('=') ? value.slice(1) : value.split('+').filter((item) => item !== '')];
            }),
        );
  return { step: url?.match(/[?&]onboardingStep=([\w-]+)/)?.[1] ?? null, answers };
}
