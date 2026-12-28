import { router, unstable_useIsNavigating as useIsNavigating, useRootNavigationState } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Platform, StatusBar, type ModalProps } from 'react-native';

import { useRootPresentation } from './presentation';

function dismiss(count: number) {
  if (count) router.dismiss(count);
  else router.replace('/');
}

function IOSFullScreenModal(props: ModalProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <>
      <StatusBar barStyle="default" />
      {ready && <Modal {...props} />}
    </>
  );
}

export function RootModal(props: Omit<ModalProps, 'visible' | 'onShow'>) {
  const presentation = useRootPresentation(useRootNavigationState(), useIsNavigating(), dismiss);
  if (!presentation) return null;
  const Host = Platform.OS === 'ios' && props.presentationStyle !== 'pageSheet' ? IOSFullScreenModal : Modal;
  return <Host {...props} visible key={presentation.attempt} onShow={presentation.onShow} />;
}
