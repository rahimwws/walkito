// Copy overrides from Shotik config, by i18n key. Empty unless a published config changed a string, so t() is untouched by default.

let overrides: Readonly<Record<string, string>> = {};

export function setCopyOverrides(next: Readonly<Record<string, string>>): void {
  overrides = next;
}

export function copyOverride(key: string): string | undefined {
  return overrides[key];
}
