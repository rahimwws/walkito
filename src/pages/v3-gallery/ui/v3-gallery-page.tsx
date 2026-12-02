import { router } from 'expo-router';
import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { V3_PASTEL_ORDER, v3Palette, v3Pastels, v3PastelsDeep, v3Radius, v3Size, v3Space, v3Type, v3Vivid, type V3Pastel } from '@/shared/config';
import { useHoldLight } from '@/shared/lib/theme';
import { FluentIcon } from '@/shared/ui/fluent-icon';
import { celebrateRig, idleRig, painRig, thinkingRig, thumbsUpRig, waveRig } from '@/shared/ui/mascot';
import { V3Banner } from '@/shared/ui/v3/banner';
import { V3Button } from '@/shared/ui/v3/button';
import { V3Chips } from '@/shared/ui/v3/chips';
import { V3Confetti } from '@/shared/ui/v3/confetti';
import { V3Display } from '@/shared/ui/v3/display';
import { V3MascotStage, type V3MascotStageHandle } from '@/shared/ui/v3/mascot-stage';
import { V3NumberRoll } from '@/shared/ui/v3/number-roll';
import { V3OptionCard } from '@/shared/ui/v3/option-card';
import { V3Progress } from '@/shared/ui/v3/progress';
import { V3Ring } from '@/shared/ui/v3/ring';
import { V3Scale } from '@/shared/ui/v3/scale';
import { V3Body, V3Header, V3Screen } from '@/shared/ui/v3/screen';
import { V3StatCard } from '@/shared/ui/v3/stat-card';
import { V3StatementCard } from '@/shared/ui/v3/statement-card';

import { COPY } from './sample-copy';

/**
 * Development only: every piece of the v3 kit, in its states, on one
 * scrolling page, so the kit can be judged on a simulator without building a
 * screen around each piece. Reached by `walkito.dev://?v3Gallery`. A release
 * build redirects away from this route (`gallery-route.tsx`).
 *
 * The page's own tint follows the pastel chosen in "Screen tint": that is
 * `V3Screen tint` at work, fading in over the page.
 */
function Section({ name, note, children }: { name: string; note?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionName} accessibilityRole="header">
        {name}
      </Text>
      {note != null && <Text style={styles.note}>{note}</Text>}
      {children}
    </View>
  );
}

function Small({ text, onPress, variant = 'secondary' }: { text: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'ghost' }) {
  return <V3Button label={text} variant={variant} size="small" haptic="none" onPress={onPress} />;
}

export function V3GalleryPage() {
  useHoldLight();
  const [tint, setTint] = useState<V3Pastel | undefined>(undefined);
  const stage = useRef<V3MascotStageHandle>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(5);
  const [days, setDays] = useState<string | null>('5');
  const [single, setSingle] = useState('walking');
  const [multi, setMulti] = useState<string[]>(['towel']);
  const [roll, setRoll] = useState(1);
  const [ring, setRing] = useState(0.62);
  const [statement, setStatement] = useState(0);
  const [lastAnswer, setLastAnswer] = useState('-');
  const [banner, setBanner] = useState(1);
  const [burst, setBurst] = useState(0);

  const lines = COPY.statement.lines;
  const rigOfScore = score >= 8 ? painRig : score >= 4 ? thinkingRig : idleRig;

  return (
    <V3Screen
      tint={tint}
      header={<V3Header onBack={() => router.back()} backLabel={COPY.back} progress={<V3Progress value={0.4} accessibilityLabel={COPY.title} />} />}>
      <V3Body title={COPY.title}>
        <Section name={COPY.tint.name} note={COPY.tint.note}>
          <View style={styles.wrap}>
            {V3_PASTEL_ORDER.map((name) => (
              <Small key={name} text={name} variant={tint === name ? 'primary' : 'secondary'} onPress={() => setTint(name)} />
            ))}
            <Small text={COPY.none} variant="ghost" onPress={() => setTint(undefined)} />
          </View>
          <View style={styles.wrap}>
            {V3_PASTEL_ORDER.map((name) => (
              <View key={name} style={styles.swatchPair}>
                <View style={[styles.swatch, { backgroundColor: v3Pastels[name] }]} />
                <View style={[styles.swatch, { backgroundColor: v3PastelsDeep[name] }]} />
              </View>
            ))}
            {v3Vivid.map((hex) => (
              <View key={hex} style={[styles.dot, { backgroundColor: hex }]} />
            ))}
          </View>
        </Section>

        <Section name="V3Display" note={COPY.displayNote}>
          {COPY.display.map((text) => (
            <V3Display key={text} text={text} />
          ))}
          <V3Display text={COPY.display[1]} align="center" />
        </Section>

        <Section name="V3MascotStage" note={COPY.stage.note}>
          <V3MascotStage ref={stage} rig={waveRig} state="idle" disc="peach" line={COPY.stage.ask} typed />
          <View style={styles.wrap}>
            <Small
              text={answered ? COPY.stage.answered : COPY.stage.answer}
              onPress={() => {
                setAnswered(false);
                stage.current?.react({ rig: thumbsUpRig, line: COPY.stage.reply }, () => setAnswered(true));
              }}
            />
            <Small
              text={COPY.stage.again}
              variant="ghost"
              onPress={() => {
                setAnswered(false);
                stage.current?.settle();
              }}
            />
          </View>
          <View style={[styles.well, { backgroundColor: v3Pastels.mint }]}>
            <V3MascotStage rig={celebrateRig} state="celebrate" size={v3Size.mascotHero} surface={v3Pastels.mint} line={COPY.stage.below} bubble="below" />
          </View>
          <V3MascotStage rig={idleRig} disc="lilac" line={COPY.stage.above} bubble="above" />
        </Section>

        <Section name="V3Scale" note={COPY.scale.note}>
          <View style={[styles.well, { backgroundColor: v3Pastels.peach }]}>
            <V3MascotStage rig={rigOfScore} surface={v3Pastels.peach} />
          </View>
          <V3Scale
            value={score}
            onChange={setScore}
            minLabel={COPY.scale.min}
            maxLabel={COPY.scale.max}
            valueLabel={(value) => `${value} ${COPY.scale.value}`}
            accessibilityLabel={COPY.scale.label}
          />
        </Section>

        <Section name="V3Chips">
          <V3Chips
            value={days}
            onChange={setDays}
            options={[
              { value: '3', label: COPY.chips.three },
              { value: '5', label: COPY.chips.five },
              { value: '7', label: COPY.chips.seven },
            ]}
          />
          <V3Chips
            value={null}
            onChange={() => undefined}
            options={[
              { value: 'a', label: COPY.chips.mornings },
              { value: 'b', label: COPY.chips.evenings },
            ]}
          />
        </Section>

        <Section name={COPY.part1.name} note={COPY.part1.note}>
          <V3OptionCard label={COPY.part1.walking} emoji="shoe" tone="peach" selected={single === 'walking'} onPress={() => setSingle('walking')} />
          <V3OptionCard
            label={COPY.part1.running}
            emoji="run"
            tone="sky"
            selected={single === 'running'}
            badge={COPY.part1.recommended}
            onPress={() => setSingle('running')}
          />
          <V3OptionCard
            label={COPY.part1.towel}
            multi
            selected={multi.includes('towel')}
            onPress={() => setMulti((now) => (now.includes('towel') ? now.filter((value) => value !== 'towel') : [...now, 'towel']))}
          />
          <V3Button label={COPY.part1.continue} onPress={() => undefined} />
          <V3Button label={COPY.part1.later} variant="secondary" onPress={() => undefined} />
          <V3Button label={COPY.part1.skip} variant="ghost" onPress={() => undefined} />
          <V3Progress chapters={[1, 0.6, 0, 0]} />
        </Section>

        <Section name="V3NumberRoll, V3Ring" note={COPY.roll.note}>
          <V3NumberRoll key={roll} value={25 * roll} format={(value) => `${value} ${COPY.roll.minutes}`} style={styles.rolled} />
          <View style={styles.wrap}>
            <Small text={COPY.replay} onPress={() => setRoll((now) => now + 1)} />
            <Small text={COPY.roll.ring} onPress={() => setRing((now) => (now >= 1 ? 0.1 : Math.min(now + 0.3, 1)))} />
          </View>
          <V3Ring progress={ring} percent={(value) => `${value}%`} accessibilityLabel={COPY.roll.building} />
        </Section>

        <Section name="V3StatementCard" note={`${COPY.statement.answered} ${lastAnswer}. ${COPY.statement.note}`}>
          <V3StatementCard
            key={statement}
            statement={lines[statement % lines.length]}
            picture={<FluentIcon name="foot" size={72} />}
            yesLabel={COPY.statement.yes}
            noLabel={COPY.statement.no}
            behind={lines.length - 1 - (statement % lines.length)}
            onAnswer={(answer) => {
              setLastAnswer(answer);
              setStatement((now) => now + 1);
            }}
          />
        </Section>

        <Section name="V3StatCard">
          <V3StatCard
            picture={<FluentIcon name="heart" size={72} />}
            figure={COPY.stat.figure}
            body={COPY.stat.body}
            source={COPY.stat.source}
            sourceLink={COPY.stat.link}
            onSource={() => undefined}
          />
        </Section>

        <Section name="V3Banner">
          <V3Banner key={banner} title={COPY.banner.app} time={COPY.banner.time} body={COPY.banner.body} />
          <View style={styles.spacer} />
          <Small text={COPY.replay} onPress={() => setBanner((now) => now + 1)} />
        </Section>

        <Section name="V3Confetti" note={COPY.confetti.note}>
          <Small text={COPY.replay} onPress={() => setBurst((now) => now + 1)} />
        </Section>
      </V3Body>
      {burst > 0 && <V3Confetti key={burst} />}
    </V3Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: v3Space.md, marginTop: v3Space.xl },
  sectionName: { ...v3Type.heading, color: v3Palette.ink },
  note: { ...v3Type.caption, color: v3Palette.inkMuted },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: v3Space.sm },
  swatchPair: { flexDirection: 'row' },
  swatch: { width: v3Space.xl, height: v3Space.xl },
  dot: { width: v3Space.lg, height: v3Space.lg, borderRadius: v3Space.sm },
  well: { alignItems: 'center', padding: v3Space.lg, borderRadius: v3Radius.card },
  rolled: { ...v3Type.cardNumber, color: v3Palette.ink },
  spacer: { height: v3Space.xxl },
});
