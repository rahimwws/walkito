import { useRouter } from 'expo-router';
import { ScrollView } from 'react-native';

import { Activity, ActivityTabs, AccountBar } from '@/widgets/activity';

import { useSeedDemoTrigger } from '../model/seed-demo';

export function ProgressPage() {
  const router = useRouter();
  useSeedDemoTrigger();
  return (
    <ScrollView contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
      <AccountBar progress />
      <ActivityTabs selected="activity" onSelect={(tab) => {
        if (tab === 'settings') router.push('/settings');
        if (tab === 'help') router.push({ pathname: '/profile', params: { tab } });
      }} />
      <Activity />
    </ScrollView>
  );
}
