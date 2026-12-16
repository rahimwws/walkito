import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import ArrowUpRight01Icon from '@hugeicons/core-free-icons/ArrowUpRight01Icon';
import Cancel01Icon from '@hugeicons/core-free-icons/Cancel01Icon';
import File01Icon from '@hugeicons/core-free-icons/File01Icon';
import GlobalIcon from '@hugeicons/core-free-icons/GlobalIcon';
import MessageEdit01Icon from '@hugeicons/core-free-icons/MessageEdit01Icon';
import Shield01Icon from '@hugeicons/core-free-icons/Shield01Icon';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CareStreakSwitch } from '@/features/care-week';
import { LanguageOptions } from '@/features/language-switch';
import { LEGAL, colors, fonts, target } from '@/shared/config';
import { LANGUAGE_META, useLanguage, useT, type Key } from '@/shared/lib/i18n';
import { TITLE_SCALE } from '@/widgets/session-player';

import { writeToUs } from '../lib/write-to-us';

import { AccountRow } from './account-row';
import { AppearanceSettings } from './appearance-settings';
import { Row, Section } from './dawn-list';
import { EmailSettings } from './email-settings';
import { NotificationSettings } from './notification-settings';
import { PlanSettings } from './plan-settings';
import { SoundSettings } from './sound-settings';
import { SubscriptionSettings } from './subscription-settings';

/**
 * The documents a subscribing app must link. Rows with no URL yet are shown
 * greyed rather than hidden: a settings screen that silently omits the
 * privacy policy looks finished; one that shows it unavailable is a reminder
 * that it is not.
 */
const LINKS: { label: Key; url: string; icon: IconSvgElement }[] = [
  { label: 'settings.terms', url: LEGAL.terms, icon: File01Icon },
  { label: 'settings.privacy', url: LEGAL.privacy, icon: Shield01Icon },
];

export function SettingsPage() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const language = LANGUAGE_META[useLanguage()].name;
  const t = useT();

  return (
    <ScrollView
      stickyHeaderIndices={[0]}
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) + 8 }]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          onPress={() => router.back()}
          style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
          <HugeiconsIcon icon={Cancel01Icon} size={23} color={colors.text} strokeWidth={1.9} />
        </Pressable>
        <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={TITLE_SCALE}>
          {t('settings.title')}
        </Text>
        <View style={styles.close} />
      </View>
      <AccountRow />
      <SubscriptionSettings />
      <View style={styles.language}>
        <Row
          icon={GlobalIcon}
          label={t('language.title')}
          value={language}
          expanded={expanded}
          accessibilityLabel={t('language.a11yLabel', { language })}
          trailingIcon={expanded ? ArrowDown01Icon : ArrowRight01Icon}
          onPress={() => setExpanded((open) => !open)}
        />
        {expanded && <LanguageOptions />}
      </View>

      <AppearanceSettings />
      <CareStreakSwitch />
      <NotificationSettings />
      <PlanSettings />
      <SoundSettings />
      <EmailSettings />

      <Section>
        <Row
          icon={MessageEdit01Icon}
          label={t('settings.write')}
          role="link"
          trailingIcon={ArrowUpRight01Icon}
          onPress={() => writeToUs(t)}
        />
        {LINKS.map((link) => {
          const ready = link.url.length > 0;
          return (
            <Row
              key={link.label}
              icon={link.icon}
              label={t(link.label)}
              hint={ready ? undefined : t('settings.unpublished')}
              role="link"
              trailingIcon={ArrowUpRight01Icon}
              disabled={!ready}
              onPress={() => {
                if (ready) Linking.openURL(link.url).catch(() => {});
              }}
            />
          );
        })}
      </Section>

      <Text style={styles.disclaimer}>{t('settings.disclaimer')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: { paddingHorizontal: 22, gap: 22 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg,
    marginHorizontal: -22,
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 8,
    borderBottomColor: colors.separator,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  close: { width: target.min, height: target.min, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.55 },
  title: { ...fonts.semibold(19, -0.25), color: colors.text, flex: 1, textAlign: 'center' },
  language: { borderBottomColor: colors.separator, borderBottomWidth: StyleSheet.hairlineWidth },
  disclaimer: { ...fonts.regular(17), color: colors.text2 },
});
