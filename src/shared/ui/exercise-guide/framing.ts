export type ArtworkEdge = 'left' | 'right' | 'both' | 'neither';
export type GuideFit = 'contain' | 'cover' | 'edges';

export function guideLayout(width: number, height: number, fit: GuideFit, edge?: ArtworkEdge, mirrored = false) {
  const anchor = fit === 'edges' ? edge : undefined;
  const mode = fit === 'cover' || anchor === 'both' ? 'cover' : 'contain';
  const pictureWidth = anchor === 'left' || anchor === 'right' ? Math.min(width, height * 4 / 3) : width;
  const left = anchor === 'right' ? width - pictureWidth : 0;
  return { left, width: pictureWidth, mode, scaleX: mirrored ? -1 : 1 } as const;
}
