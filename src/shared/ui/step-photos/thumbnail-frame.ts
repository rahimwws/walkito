type Focus = { x: number; y: number; zoom: number };

export function thumbnailFrame(width: number, height: number, focus: Focus | null) {
  if (focus == null) return { width, height, left: 0, top: 0 };
  const scale = Math.max(width / 4, height / 3) * Math.max(1, focus.zoom);
  const offset = (frame: number, image: number, center: number) =>
    Math.max(frame - image, Math.min(0, frame / 2 - center * image));
  return {
    width: 4 * scale,
    height: 3 * scale,
    left: offset(width, 4 * scale, focus.x),
    top: offset(height, 3 * scale, focus.y),
  };
}
