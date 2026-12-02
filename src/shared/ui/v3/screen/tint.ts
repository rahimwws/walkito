/**
 * A giving screen's tint, as the gradient it is drawn with. Pure, and tested.
 *
 * The deep shade at the top, the pastel a quarter of the way down, the page
 * colour from the middle: the top of the screen is a place, and whatever is
 * read or tapped in the lower half is on the page.
 */
export function tintGradient(deep: string, pastel: string, page: string, stops: { pastelAt: number; pageAt: number }): string {
  const percent = (share: number) => `${Math.round(Math.min(Math.max(share, 0), 1) * 1000) / 10}%`;
  const pastelAt = Math.min(stops.pastelAt, stops.pageAt);
  return `linear-gradient(to bottom, ${deep} 0%, ${pastel} ${percent(pastelAt)}, ${page} ${percent(stops.pageAt)})`;
}

export type TintLayer<T> = { id: number; tint: T };

/**
 * The layers of tint on a screen, oldest first. A new tint goes on top and
 * fades in over what is there; once it is in, everything under it is covered
 * and is dropped (`settleLayers`). So one tint follows another without the
 * page showing through between them.
 */
export function pushLayer<T>(layers: readonly TintLayer<T>[], tint: T): TintLayer<T>[] {
  const last = layers[layers.length - 1];
  return [...layers, { id: (last?.id ?? 0) + 1, tint }];
}

/** The layer `id` has arrived: what was under it goes. */
export function settleLayers<T>(layers: readonly TintLayer<T>[], id: number): TintLayer<T>[] {
  return layers.some((layer) => layer.id === id) ? layers.filter((layer) => layer.id >= id) : [...layers];
}
