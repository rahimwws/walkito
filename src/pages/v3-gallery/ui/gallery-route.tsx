import { Redirect } from 'expo-router';

import { V3GalleryPage } from './v3-gallery-page';

/** The gallery in development, and Home in a release build: it is a developer's page and nobody else's. */
export function V3GalleryRoute() {
  if (!__DEV__) return <Redirect href="/" />;
  return <V3GalleryPage />;
}
