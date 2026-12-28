import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { healthAccess, healthAvailable, onHealthAsked, type HealthAccess } from '@/entities/health';

export function useHealthAccess() {
  const [access, setAccess] = useState<HealthAccess | null>(null);
  useEffect(() => {
    if ((Platform.OS === 'ios' && Platform.isPad) || !healthAvailable()) return;
    let pending = true;
    void healthAccess().then((status) => {
      if (pending && healthAvailable()) setAccess(status);
    });
    const off = onHealthAsked(() => {
      pending = false;
      setAccess('current');
    });
    return () => {
      pending = false;
      off();
    };
  }, []);
  return access;
}
