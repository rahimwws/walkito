import Mail01Icon from '@hugeicons/core-free-icons/Mail01Icon';
import PencilEdit02Icon from '@hugeicons/core-free-icons/PencilEdit02Icon';
import StarIcon from '@hugeicons/core-free-icons/StarIcon';
import Settings01Icon from '@hugeicons/core-free-icons/Settings01Icon';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { setProfileName, useProfileEmail, useProfileName } from '@/entities/profile';
import { useEntitled, useSubscription } from '@/entities/purchase';
import { FollowSheet, INSTAGRAM } from '@/features/follow';
import { SafetySheet } from '@/features/safety-check';
import { APP_STORE_REVIEW_URL, PLAY_STORE_URL, SUPPORT_EMAIL, ROUTINE_STILLS, colors, fonts, target } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { Row, Section } from '@/shared/ui/dawn';
import { useColorScheme } from '@/shared/lib/theme';
import { CircleButton, Wash, sheet } from '@/shared/ui/workout';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';
import { Activity, ActivityTabs } from '@/widgets/activity';

import { NotePreviewRow } from './note-preview-row';
import { ResetRow } from './reset-row';

const periods = { annual: 'offer.plans.yearly', monthly: 'offer.plans.monthly', weekly: 'offer.weeklyTitle', lifetime: 'offer.plans.lifetime' } as const;

export function ProfilePage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const dark = useColorScheme() === 'dark';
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
      <Wash />
      <ScrollView contentInsetAdjustmentBehavior="never" keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 88 }}>
        <View style={{ height: insets.top + 164 }}>
          <Image accessible={false} source={ROUTINE_STILLS.pre_run_wide} style={styles.image} />
          <View pointerEvents="none" style={[styles.fade, dark && styles.night]} />
          <View style={[styles.actions, { top: insets.top + 6 }]}>
            <CircleButton icon={PencilEdit02Icon} label={t('profile.namePrompt')} onPress={() => setDraft(fullName)} />
            <CircleButton icon={Settings01Icon} label={t('settings.title')} onPress={() => router.push('/settings')} />
          </View>
        </View>
        <View style={styles.body}>
          <View style={styles.avatar}>
            <Text style={styles.initial} maxFontSizeMultiplier={1.2}>{Array.from(fullName.trim() || t('profile.you'))[0].toUpperCase()}</Text>
          </View>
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
  image: { width: '100%', height: '100%' },
  fade: { ...StyleSheet.absoluteFill, experimental_backgroundImage: 'linear-gradient(180deg, #080D1B55, transparent 30%, #E1E5F400 53%, #E1E5F4)' },
  night: { experimental_backgroundImage: 'linear-gradient(180deg, #080D1B88, transparent 34%, #23253300 54%, #232533)' },
  actions: { position: 'absolute', right: 16, flexDirection: 'row', gap: 10 },
  pressed: { opacity: 0.6 },
  body: { paddingHorizontal: 16, marginTop: -57, paddingBottom: 18, gap: 6 },
  avatar: { width: 92, height: 92, borderRadius: 46, backgroundColor: '#43586F', borderWidth: 3, borderColor: '#F2F4FE', justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  initial: { ...fonts.display(40), color: '#FFF' },
  name: sheet.heading,
  chip: sheet.muted,
  help: { padding: 16, gap: 12 },
  editor: { alignSelf: 'stretch', gap: 10 },
  editorTitle: { ...fonts.semibold(19), color: colors.text },
  editActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  input: { ...fonts.semibold(20), color: colors.text, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.accent },
  save: { ...fonts.semibold(17), color: colors.accent },
  control: { minHeight: target.min, justifyContent: 'center' },
  meta: { ...fonts.regular(17), color: colors.text2 },
});
