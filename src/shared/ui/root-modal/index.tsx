import { router, unstable_useIsNavigating as useIsNavigating, useRootNavigationState } from 'expo-router';
import { Modal, type ModalProps } from 'react-native';

import { useRootPresentation } from './presentation';

function dismiss(count: number) {
  if (count) router.dismiss(count);
  else router.replace('/');
}

export function RootModal(props: Omit<ModalProps, 'visible' | 'onShow'>) {
  const presentation = useRootPresentation(useRootNavigationState(), useIsNavigating(), dismiss);
  if (!presentation) return null;
  return <Modal {...props} visible key={presentation.attempt} onShow={presentation.onShow} />;
}
