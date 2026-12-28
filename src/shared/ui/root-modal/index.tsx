import { router, unstable_useIsNavigating as useIsNavigating, useRootNavigationState } from 'expo-router';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { createContext, useContext, useEffect, useState } from 'react';
import { Modal, Platform, StatusBar, type ModalProps } from 'react-native';

import { useRootPresentation } from './presentation';

function dismiss(count: number) {
  if (count) router.dismiss(count);
  else router.replace('/');
}

const Shown = createContext(true);

export function ModalStatusBar({ style }: { style: 'dark' | 'light' }) {
  return useContext(Shown) ? <ExpoStatusBar style={style} /> : null;
}

function IOSFullScreenModal({ shown, ...props }: ModalProps & { shown: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <>
      {!shown && <StatusBar barStyle="default" />}
      {ready && (
        <Shown.Provider value={shown}>
          <Modal presentationStyle="overFullScreen" {...props} />
        </Shown.Provider>
      )}
    </>
  );
}

export function FullScreenModal(props: Omit<ModalProps, 'presentationStyle' | 'onShow'>) {
  const [shown, setShown] = useState(false);
  if (Platform.OS !== 'ios') return <Modal {...props} presentationStyle="fullScreen" />;
  return <IOSFullScreenModal {...props} presentationStyle="fullScreen" shown={shown} onShow={() => setShown(true)} />;
}

export function RootModal(props: Omit<ModalProps, 'visible' | 'onShow'>) {
  const presentation = useRootPresentation(useRootNavigationState(), useIsNavigating(), dismiss);
  if (!presentation) return null;
  const { attempt, shown, onShow } = presentation;
  if (Platform.OS === 'ios' && props.presentationStyle !== 'pageSheet') {
    return <IOSFullScreenModal {...props} visible key={attempt} shown={shown} onShow={onShow} />;
  }
  return <Modal {...props} visible key={attempt} onShow={onShow} />;
}
