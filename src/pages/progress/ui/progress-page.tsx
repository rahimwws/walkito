import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { RaiseRecount } from '@/features/next-session';
import { Wash } from '@/shared/ui/workout';
import { Activity, ActivityTabs, AccountBar } from '@/widgets/activity';

import { useSeedDemoTrigger } from '../model/seed-demo';
import { OnFeetCard } from './on-feet-card';

export function ProgressPage() {
  const router = useRouter();
  useSeedDemoTrigger();
  return (
    <View style={{ flex: 1 }}>
      <Wash />
      <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
      <AccountBar progress />
      <ActivityTabs selected="activity" onSelect={(tab) => {
        if (tab === 'settings') router.push('/settings');
        if (tab === 'help') router.push({ pathname: '/profile', params: { tab } });
      }} />
      <RaiseRecount />
      <OnFeetCard />
      <Activity />
      </ScrollView>
    </View>
  );
}
