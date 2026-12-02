import { useRef, type ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { v3Motion, v3Palette, v3Pastels, v3Radius, v3Size, v3Space, type V3Pastel } from '@/shared/config';
import { useT, type Translate } from '@/shared/lib/i18n';
import type { FluentName } from '@/shared/ui/fluent-icon';
import type { MascotRig, MascotState } from '@/shared/ui/mascot';
import { advancesByItself, pickResult, showsContinue, useV3AutoAdvance } from '@/shared/ui/v3/auto-advance';
import { V3Button } from '@/shared/ui/v3/button';
import { V3MascotStage, type V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';
import { V3OptionCard } from '@/shared/ui/v3/option-card';
import { V3Body, useV3ScreenTint } from '@/shared/ui/v3/screen';

import { listOf } from '../../model/flow';
import { V3_QUESTIONS } from '../../model/questions';
import type { V3StepProps } from '../step-props';

/**
 * The asking scaffold of spec D2 for the questions of group B: a tinted band
 * with the mascot and its bubble over a page-coloured sheet with the answers,
 * and the bottom action area outside the scroll view. The question is the
 * bubble; an answer is answered in it (`V3MascotStage.react`).
 *
 * The tint is the screen's gradient (`useV3ScreenTint`): the band is the
 * gradient's top and the sheet is the page colour over its lower half, with
 * its top corners rounded.
 */
export function AskBody({
  pastel,
  rig,
  state,
  line,
  stage,
  footer,
  masked,
  children,
}: {
  pastel: V3Pastel;
  rig: MascotRig;
  state?: MascotState;
  line: string;
  stage: React.Ref<V3MascotStageHandle>;
  footer?: ReactNode;
  masked?: boolean;
  children: ReactNode;
}) {
  useV3ScreenTint(pastel);
  const { height } = useWindowDimensions();
  const small = height < 740;
  return (
    <V3Body masked={masked} footer={footer} contentStyle={styles.content}>
      <View style={styles.band}>
        <V3MascotStage
          ref={stage}
          rig={rig}
          state={state}
          size={small ? 108 : v3Size.mascotAsk}
          surface={v3Pastels[pastel]}
          line={line}
          bubble="beside"
        />
      </View>
      <View style={styles.sheet}>{children}</View>
    </V3Body>
  );
}

/** How long a reply is read after a button (spec D8 `reply`); after a tap on an answer it is `replyAdvance`. */
export const BUTTON_REPLY_MS = 700;

export type AskOption = { value: string; label: string; caption?: string; emoji?: FluentName };

/** The options of a question in `V3_QUESTIONS`, in her language, with the drawings a screen gives them. */
export function askOptions(key: string, t: Translate, emoji?: Readonly<Record<string, FluentName>>): AskOption[] {
  return (V3_QUESTIONS[key]?.options ?? []).map((option) => ({
    value: option.value,
    label: option.label(t),
    caption: option.caption?.(t),
    emoji: emoji?.[option.value] ?? option.emoji,
  }));
}

export type AskReply = { rig: MascotRig; state?: MascotState; line: string };

/**
 * A question of one answer (role, day, runner, toe, bunion): a tap selects,
 * the mascot answers in its bubble, and the screen moves on after the reply
 * (`replyAdvance`); a tap on the answer already chosen goes now. A screen
 * reader never moves on by itself: it gets a Continue after the reply.
 */
export function AskSingle({
  props,
  pastel,
  rig,
  state,
  question,
  options,
  reply,
  top,
  masked,
  renderOptions,
}: {
  props: Pick<V3StepProps, 'answer' | 'setAnswer' | 'next' | 'canContinue' | 'busy'>;
  pastel: V3Pastel;
  rig: MascotRig;
  state?: MascotState;
  question: string;
  options: readonly AskOption[];
  reply: (value: string) => AskReply;
  top?: ReactNode;
  masked?: boolean;
  /** Draws the answers itself (a grid of tiles); the cards by default. */
  renderOptions?: (given: { selected: string[]; pick: (value: string) => void }) => ReactNode;
}) {
  const t = useT();
  const stage = useRef<V3MascotStageHandle>(null);
  const advance = useV3AutoAdvance();
  const selected = listOf(props.answer);
  const rules = { multi: false, screenReader: advance.screenReader };
  const waiting = useRef(false);

  const pick = (value: string) => {
    if (advancesByItself(rules) && waiting.current && pickResult(selected, value) === 'skip') {
      advance.skip();
      return;
    }
    props.setAnswer([value]);
    stage.current?.react(reply(value));
    if (!advancesByItself(rules)) return;
    waiting.current = true;
    advance.schedule(() => {
      waiting.current = false;
      props.next();
    }, v3Motion.timing.replyAdvance);
  };

  return (
    <AskBody
      pastel={pastel}
      rig={rig}
      state={state}
      line={question}
      stage={stage}
      masked={masked}
      footer={
        showsContinue(rules) ? (
          <V3Button label={t('onboarding.cta.continue')} onPress={() => props.next()} disabled={!props.canContinue} loading={props.busy} />
        ) : undefined
      }>
      {top}
      {renderOptions != null ? (
        renderOptions({ selected, pick })
      ) : (
        <View accessibilityRole="radiogroup" style={styles.options}>
          {options.map((option) => (
            <V3OptionCard
              key={option.value}
              label={option.label}
              caption={option.caption}
              emoji={option.emoji}
              selected={selected.includes(option.value)}
              onPress={() => pick(option.value)}
            />
          ))}
        </View>
      )}
    </AskBody>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 0, paddingTop: 0, gap: 0 },
  band: { paddingHorizontal: v3Space.gutter, paddingTop: v3Space.sm, paddingBottom: v3Space.lg },
  sheet: {
    flexGrow: 1,
    gap: v3Space.md,
    paddingHorizontal: v3Space.gutter,
    paddingTop: v3Space.xl,
    backgroundColor: v3Palette.page,
    borderTopLeftRadius: v3Radius.card + 8,
    borderTopRightRadius: v3Radius.card + 8,
    borderCurve: 'continuous',
  },
  options: { gap: v3Space.md },
});
