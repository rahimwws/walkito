import ArrowLeft02Icon from '@hugeicons/core-free-icons/ArrowLeft02Icon';
import Delete02Icon from '@hugeicons/core-free-icons/Delete02Icon';
import Mail01Icon from '@hugeicons/core-free-icons/Mail01Icon';
import MessageEdit01Icon from '@hugeicons/core-free-icons/MessageEdit01Icon';
import Settings02Icon from '@hugeicons/core-free-icons/Settings02Icon';
import StarIcon from '@hugeicons/core-free-icons/StarIcon';
import User02Icon from '@hugeicons/core-free-icons/User02Icon';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sessions, todayDayNumber, useLogsVersion, useStreak } from '@/entities/program';
import { firstName, setProfileName, useProfileEmail, useProfileName } from '@/entities/profile';
import { useCareStreakVisible } from '@/features/care-week';
import { FollowSheet, INSTAGRAM } from '@/features/follow';
import { APP_STORE_REVIEW_URL, PLAY_STORE_URL, SUPPORT_EMAIL, accents, colors, fonts, target } from '@/shared/config';
import { track } from '@/shared/lib/analytics';
import { useT } from '@/shared/lib/i18n';
import { useColorScheme } from '@/shared/lib/theme';
import { Row, Section } from '@/shared/ui/dawn';
import { REPLAY_MASK } from '@/shared/ui/replay-mask';

import { DeleteAccountSheet } from './delete-account-sheet';
import { NotePreviewRow } from './note-preview-row';
import { ResetRow } from './reset-row';

const AVATAR = 94;

/**
 * The person, in the Dawn look: back and settings over the identity (an initial, the name, the address
 * and the day of the plan) and the two numbers this screen honestly has, then
 * unboxed rows split by hairlines. Only real data is shown.
 *
 * A pushed screen rather than a sheet: it is where the App Store's required
 * exits live (the subscription terms, the privacy policy in Settings, and
 * account deletion), and those must be findable rather than dismissed past.
 */
export function ProfilePage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { fontScale, width } = useWindowDimensions();
  const t = useT();
  const stacked = width < 350 || fontScale >= 1.35;
  const danger = accents[useColorScheme()].red.fill;

  const fullName = useProfileName();
  const name = firstName(fullName);
  const [draft, setDraft] = useState<string | null>(null);
  const save = () => {
    if (draft == null || !draft.trim()) return;
    setProfileName(draft);
    setDraft(null);
    void Haptics.selectionAsync();
  };
  useLogsVersion();
  const streak = useStreak();
  const showStreak = useCareStreakVisible();
  const email = useProfileEmail();
  /** Where "Rate Walkito" goes on this phone: the store that sold the app. */
  const rateUrl = Platform.OS === 'ios' ? APP_STORE_REVIEW_URL : PLAY_STORE_URL;

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [followOpen, setFollowOpen] = useState(false);

  const stats = [
    ...(showStreak ? [streak.current > 0
      ? t('careWeek.streak', { count: streak.current })
      : t('careWeek.days', { count: streak.total })] : []),
    t('profile.sessionsDone', { count: sessions().length }),
  ];
  const initial = name.trim().length > 0 ? Array.from(name.trim())[0].toLocaleUpperCase() : null;

  return (
    <View style={styles.screen} {...REPLAY_MASK}>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 20) + 32 }}>
        <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
          <HeaderButton icon={ArrowLeft02Icon} label={t('common.back')} onPress={() => router.back()} />
          <HeaderButton icon={Settings02Icon} label={t('settings.title')} onPress={() => router.push('/settings')} />
        </View>

        <View style={styles.body}>
          <Text style={styles.title} accessibilityRole="header">{t('home.today.profile')}</Text>
          <View style={styles.card}>
            <View style={[styles.identity, stacked && styles.identityLarge]}>
              <View style={styles.who}>
                <View style={styles.avatar}>
                  {initial != null ? <Text style={styles.initial} maxFontSizeMultiplier={1.2}>{initial}</Text> : (
                    <HugeiconsIcon icon={User02Icon} size={44} color={colors.accent} strokeWidth={1.7} />
                  )}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t('profile.namePrompt')}
                    hitSlop={6}
                    onPress={() => setDraft(fullName)}
                    style={({ pressed }) => [styles.edit, pressed && styles.pressed]}>
                    <HugeiconsIcon icon={MessageEdit01Icon} size={19} color={colors.onAccent} strokeWidth={2} />
                  </Pressable>
                </View>
                <Text style={styles.name}>{name.length > 0 ? name : t('profile.you')}</Text>
                <Text style={styles.meta}>{t('home.today.dayN', { count: todayDayNumber() })}</Text>
              </View>
              <View style={styles.stats}>
                {stats.map((stat, index) => (
                  <Text key={stat} style={[styles.stat, index > 0 && styles.statDivided]}>{stat}</Text>
                ))}
              </View>
            </View>
            {showStreak && <Text style={styles.meta}>{t('careWeek.rule')}</Text>}
          </View>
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

          <Section>
            <Row icon={Settings02Icon} label={t('settings.title')} onPress={() => router.push('/settings')} />
            <Row
              icon={INSTAGRAM.icon}
              label={t('follow.title')}
              onPress={() => {
                track('instagram_offer_viewed', { from: 'profile' });
                setFollowOpen(true);
              }}
            />
            {/* The store's own review page, always one tap away. Hidden on
                Android until the Play listing is live. */}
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

          {/* The address Apple gave on the first sign-in: shown so the person
              sees what support would reach them on. Nothing to sign out of. */}
          {email.length > 0 && (
            <Section title={t('profile.sectionEmail')}>
              <Row icon={Mail01Icon} label={email} />
            </Section>
          )}

          {/* Last, and the only destructive thing on the screen. */}
          <Section>
            <Row icon={Delete02Icon} label={t('profile.deleteAccount')} labelColor={danger} onPress={() => setDeleteOpen(true)} />
          </Section>
          {__DEV__ && (
            <Section>
              <NotePreviewRow />
              <ResetRow />
            </Section>
          )}
        </View>
      </ScrollView>

      <DeleteAccountSheet visible={deleteOpen} onClose={() => setDeleteOpen(false)} />
      <FollowSheet visible={followOpen} from="profile" onClose={() => setFollowOpen(false)} />
    </View>
  );
}

function HeaderButton({ icon, label, onPress }: { icon: IconSvgElement; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
      <HugeiconsIcon icon={icon} size={24} color={colors.text} strokeWidth={1.8} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: 24, paddingBottom: 18, flexDirection: 'row', justifyContent: 'space-between' },
  headerButton: {
    width: target.min,
    height: target.min,
    borderRadius: target.min / 2,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
  body: { paddingHorizontal: 24, gap: 22 },
  title: { ...fonts.bold(27, -0.65), color: colors.text },
  card: { padding: 22, gap: 18, backgroundColor: colors.surface, borderRadius: 26, borderCurve: 'continuous', boxShadow: '0 6px 23px rgba(34,24,51,0.12)' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  identityLarge: { flexDirection: 'column', alignItems: 'stretch' },
  edit: { position: 'absolute', right: -3, bottom: -3, width: 40, height: 40, borderRadius: 20, borderWidth: 3, borderColor: colors.surface, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  editor: { gap: 10 },
  editorTitle: { ...fonts.semibold(19), color: colors.text },
  editActions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { ...fonts.bold(32, -0.5), color: colors.accent },
  who: { gap: 5, flexGrow: 1, flexShrink: 1, flexBasis: 'auto', alignItems: 'center', minWidth: 100 },
  name: { ...fonts.bold(25, -0.55), textAlign: 'center', color: colors.text },
  input: { ...fonts.semibold(20), color: colors.text, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.accent },
  save: { ...fonts.semibold(17), color: colors.accent },
  control: { minHeight: target.min, justifyContent: 'center' },
  meta: { ...fonts.regular(17), color: colors.text2 },
  stats: { flexGrow: 1, minWidth: 90, flexShrink: 1 },
  stat: { ...fonts.semibold(19, -0.25), color: colors.text, fontVariant: ['tabular-nums'], paddingVertical: 12 },
  statDivided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
});
