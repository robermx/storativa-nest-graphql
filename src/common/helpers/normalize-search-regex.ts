export function normalizeSearchRegex(value: string): string {
  return value
    .normalize('NFC')
    .toLowerCase()
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/[aá]/g, '[aá]')
    .replace(/[eé]/g, '[eé]')
    .replace(/[ií]/g, '[ií]')
    .replace(/[oó]/g, '[oó]')
    .replace(/[uúü]/g, '[uúü]');
}
