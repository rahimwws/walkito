import ArrowDown01Icon from '@hugeicons/core-free-icons/ArrowDown01Icon';
import ArrowRight01Icon from '@hugeicons/core-free-icons/ArrowRight01Icon';
import GlobalIcon from '@hugeicons/core-free-icons/GlobalIcon';
import HealthIcon from '@hugeicons/core-free-icons/HealthIcon';
import Location01Icon from '@hugeicons/core-free-icons/Location01Icon';
import Notification01Icon from '@hugeicons/core-free-icons/Notification01Icon';
import PaintBoardIcon from '@hugeicons/core-free-icons/PaintBoardIcon';
import UserIcon from '@hugeicons/core-free-icons/UserIcon';
import VolumeHighIcon from '@hugeicons/core-free-icons/VolumeHighIcon';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConnectHealthButton, useHealthAccess } from '@/features/connect-health';
import { LanguageOptions } from '@/features/language-switch';
import { LEGAL, accents, colors, fonts } from '@/shared/config';
import { useT } from '@/shared/lib/i18n';
import { useSheetRoute } from '@/shared/lib/sheet-route';
import { useColorScheme } from '@/shared/lib/theme';
import { SIDE } from '@/shared/ui/ref-kit';
import { ReplayMask } from '@/shared/ui/replay-mask';
import { Wash, tones } from '@/shared/ui/workout';
import { AccountBar, ActivityTabs } from '@/widgets/activity';

import { writeToUs } from '../lib/write-to-us';
import { AccountRow } from './account-row';
import { AppearanceSettings } from './appearance-settings';
import { Row } from './dawn-list';
import { EmailSettings } from './email-settings';
import { NotificationSettings } from './notification-settings';
import { SoundSettings } from './sound-settings';
import { SubscriptionSettings } from './subscription-settings';

function Setting({ icon, label, children, onPress }: { icon: IconSvgElement; label: string; children?: ReactNode; onPress?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View>
      <Pressable style={({ pressed }) => [styles.row, pressed && styles.pressed]} accessibilityRole="button"
        accessibilityState={children ? { expanded } : undefined} onPress={onPress ?? (() => setExpanded(!expanded))}>
        <HugeiconsIcon icon={icon} size={26} color={colors.text2} strokeWidth={2} />
        <Text style={styles.name}>{label}</Text>
        <HugeiconsIcon icon={expanded ? ArrowDown01Icon : ArrowRight01Icon} size={16} color={colors.text3} />
      </Pressable>
      {expanded && <View style={styles.panel}>{children}</View>}
    </View>
  );
}

export function SettingsPage() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const t = useT();
  const danger = accents[useColorScheme()].red.fill;
  const health = useHealthAccess();
  const android = Platform.OS === 'android';
  const [remove, setRemove] = useState(false);
  useSheetRoute('delete-account', remove, '/sheet/delete-account', null, () => setRemove(false));

  return (
    <View style={{ flex: 1 }}>
      <Wash />
      <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: Math.max(insets.bottom, 20) }}>
      <AccountBar />
      <ActivityTabs selected="settings" onSelect={(tab) => {
        if (tab === 'activity') router.navigate('/progress');
        if (tab === 'help') router.navigate({ pathname: '/profile', params: { tab } });
      }} />
      <View style={styles.body}>
        <Setting icon={Location01Icon} label={t('home.whereItHurts')} onPress={() => router.push({ pathname: '/relief/where', params: { edit: 'programme' } })} />
        <Setting icon={GlobalIcon} label={t('language.title')}><LanguageOptions /></Setting>
        <Setting icon={PaintBoardIcon} label={t('settings.appearance.title')}><AppearanceSettings /></Setting>
        <Setting icon={Notification01Icon} label={t('settings.notifications.title')}><NotificationSettings /></Setting>
        {health != null && (
          <Setting icon={HealthIcon} label={t(android ? 'settings.health.android' : 'settings.health.ios')}>
            <ReplayMask>
              <View style={styles.health}>
                <Text style={styles.disclaimer}>{t(android ? 'settings.health.steps' : 'settings.health.stepsAndStand')}</Text>
                {health === 'never' ? <ConnectHealthButton /> : (
                  <Text style={styles.disclaimer}>{t(android ? 'settings.health.manageAndroid' : 'settings.health.manageIos')}</Text>
                )}
              </View>
            </ReplayMask>
          </Setting>
        )}
        <Setting icon={VolumeHighIcon} label={t('relief.sound')}><SoundSettings /></Setting>
        <SubscriptionSettings />
        <Setting icon={UserIcon} label={t('settings.account.title')}>
          <AccountRow />
          <EmailSettings />
          <Row label={t('settings.write')} onPress={() => writeToUs(t)} />
          <Row label={t('settings.terms')} role="link" onPress={() => void Linking.openURL(LEGAL.terms).catch(() => {})} />
          <Row label={t('settings.privacy')} role="link" onPress={() => void Linking.openURL(LEGAL.privacy).catch(() => {})} />
          <Text style={styles.disclaimer}>{t('settings.disclaimer')}</Text>
        </Setting>
      </View>
      <Pressable style={styles.remove} accessibilityRole="button" onPress={() => setRemove(true)}>
        <Text style={[styles.destructive, { color: danger }]}>{t('profile.deleteAccount')}</Text>
      </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 18, marginHorizontal: SIDE, marginTop: 20, backgroundColor: tones.glass, borderRadius: 22 },
  panel: { paddingVertical: 10, gap: 16 },
  health: { gap: 14 },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 18 },
  name: { ...fonts.medium(17), color: colors.text, flex: 1 },
  pressed: { opacity: 0.6 },
  disclaimer: { ...fonts.regular(17), color: colors.text2 },
  remove: { alignItems: 'center', justifyContent: 'center', minHeight: 48, marginTop: 22 },
  destructive: fonts.semibold(17),
});
