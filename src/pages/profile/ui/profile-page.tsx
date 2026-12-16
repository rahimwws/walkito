import Mail01Icon from '@hugeicons/core-free-icons/Mail01Icon';
import PencilEdit02Icon from '@hugeicons/core-free-icons/PencilEdit02Icon';
import StarIcon from '@hugeicons/core-free-icons/StarIcon';
import { HugeiconsIcon } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { setProfileName, useProfileEmail, useProfileName } from '@/entities/profile';
import { useEntitled, useSubscription } from '@/entities/purchase';
import { FollowSheet, INSTAGRAM } from '@/features/follow';
import { SafetySheet } from '@/features/safety-check';
import { APP_STORE_REVIEW_URL, PLAY_STORE_URL, SUPPORT_EMAIL, colors, fonts, target } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { Row, Section } from '@/shared/ui/dawn';
import { MascotStill, waveRig } from '@/shared/ui/mascot';
import { BackSquare, SIDE, Wash } from '@/shared/ui/ref-kit';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { Activity, ActivityTabs } from '@/widgets/activity';

import { NotePreviewRow } from './note-preview-row';
import { ResetRow } from './reset-row';

const periods = { annual: 'offer.plans.yearly', monthly: 'offer.plans.monthly', weekly: 'offer.weeklyTitle', lifetime: 'offer.plans.lifetime' } as const;

export function ProfilePage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const t = useT();
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const fullName = useProfileName();
  const email = useProfileEmail();
  const subscription = useSubscription();
  const entitled = useEntitled();
  const rateUrl = Platform.OS === 'ios' ? APP_STORE_REVIEW_URL : PLAY_STORE_URL;
  const [followOpen, setFollowOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const save = () => {
    if (draft == null || !draft.trim()) return;
    setProfileName(draft);
    setDraft(null);
    void Haptics.selectionAsync();
  };

  return (
    <View style={styles.screen} {...REPLAY_MASK}>
      <ScrollView contentInsetAdjustmentBehavior="never" keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 32 }}>
        <View style={[styles.hero, { height: Math.max(360, width * 1.04) }]}>
          <Wash top from={1} start={0.3} />
          <Svg style={styles.curve} width="100%" height={36} viewBox="0 0 400 36" preserveAspectRatio="none">
            <Path d="M0 36V22 Q200 -18 400 22V36Z" fill={colors.bg} />
          </Svg>
          <View style={[styles.back, { top: insets.top + 6 }]}><BackSquare onPress={() => router.back()} /></View>
          <MascotStill rig={waveRig} size={Math.min(width * 0.72, 288)} />
        </View>
        <View style={styles.body}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('profile.namePrompt')} hitSlop={8}
            onPress={() => setDraft(fullName)} style={({ pressed }) => [styles.edit, pressed && styles.pressed]}>
            <HugeiconsIcon icon={PencilEdit02Icon} size={20} color={colors.onAccent} strokeWidth={2} />
          </Pressable>
          <Text style={styles.name} accessibilityRole="header">{fullName.trim() || t('profile.you')}</Text>
          <Text style={styles.chip}>{t(subscription ? periods[subscription.period] : entitled ? 'settings.subscription.active' : 'settings.subscription.free')}</Text>
          {draft != null && (
            <View style={styles.editor}>
              <Text style={styles.editorTitle}>{t('profile.namePrompt')}</Text>
              <TextInput
                autoFocus
                textContentType="name"
                autoCapitalize="words"
                autoCorrect={false}
                value={draft}
                onChangeText={setDraft}
                accessibilityLabel={t('profile.namePrompt')}
                returnKeyType="done"
                onSubmitEditing={save}
                style={styles.input}
              />
              <View style={styles.editActions}>
                <Pressable accessibilityRole="button" style={styles.control} onPress={() => setDraft(null)}>
                  <Text style={styles.meta}>{t('common.close')}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" style={styles.control} disabled={!draft.trim()} onPress={save}>
                  <Text style={[styles.save, !draft.trim() && styles.pressed]}>{t('profile.nameSave')}</Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
        <ActivityTabs selected={tab === 'help' ? 'help' : 'activity'} onSelect={(next) => {
          if (next === 'settings') router.push('/settings');
          else router.setParams({ tab: next });
        }} />
        {tab !== 'help' ? <Activity profile /> : (
          <View style={styles.help}>
            <Section>
            <Row label={t('safety.title')} onPress={() => setSafetyOpen(true)} />
            <Row
              icon={INSTAGRAM.icon}
              label={t('follow.title')}
              onPress={() => {
                track('instagram_offer_viewed', { from: 'profile' });
                setFollowOpen(true);
              }}
            />
            {rateUrl != null && (
              <Row
                icon={StarIcon}
                label={t('profile.rate')}
                onPress={() => {
                  track('rate_app_tapped', { from: 'profile' });
                  void Linking.openURL(rateUrl).catch(() => {});
                }}
              />
            )}
            <Row
              icon={Mail01Icon}
              label={t('profile.contactSupport')}
              onPress={() => {
                void Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Walkito')}`).catch(() => {});
              }}
            />
          </Section>
          {email.length > 0 && (
            <Section title={t('profile.sectionEmail')}>
              <Row icon={Mail01Icon} label={email} />
            </Section>
          )}

          {__DEV__ && (
            <Section>
              <NotePreviewRow />
              <ResetRow />
            </Section>
          )}
          </View>
        )}
      </ScrollView>
      <FollowSheet visible={followOpen} from="profile" onClose={() => setFollowOpen(false)} />
      <SafetySheet visible={safetyOpen} onClose={() => setSafetyOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  hero: { alignItems: 'center', justifyContent: 'flex-end' },
  curve: { position: 'absolute', bottom: 0 },
  back: { position: 'absolute', left: SIDE },
  pressed: { opacity: 0.6 },
  body: { paddingHorizontal: SIDE, alignItems: 'center', paddingTop: 44, paddingBottom: 8, gap: 8 },
  edit: { position: 'absolute', right: 46, top: -6, width: 40, height: 40, borderRadius: 16, backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center' },
  name: { ...fonts.semibold(24), textAlign: 'center', color: colors.text },
  chip: { ...fonts.medium(17), textAlign: 'center', color: colors.text, backgroundColor: colors.accentSoft, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12, overflow: 'hidden' },
  help: { padding: SIDE, gap: 12 },
  editor: { alignSelf: 'stretch', gap: 10 },
  editorTitle: { ...fonts.semibold(19), color: colors.text },
  editActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  input: { ...fonts.semibold(20), color: colors.text, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.accent },
  save: { ...fonts.semibold(17), color: colors.accent },
  control: { minHeight: target.min, justifyContent: 'center' },
  meta: { ...fonts.regular(17), color: colors.text2 },
});
