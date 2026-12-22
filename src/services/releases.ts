import releases from '../releases.json';

export interface Release {
  version: string;
  title: string;
  changes: string[];
}

export const CURRENT_RELEASE: Release = releases[0];

export function compareVersions(a: string, b: string): number {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (left[i] || 0) - (right[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function isRelease(value: unknown): value is Release {
  const r = value as Release | null;
  return (
    typeof r?.version === 'string' &&
    typeof r.title === 'string' &&
    Array.isArray(r.changes) &&
    r.changes.every((c) => typeof c === 'string')
  );
}

/** Releases newer than the given version, newest first. */
export function releasesAfter(list: unknown, version: string): Release[] {
  if (!Array.isArray(list)) return [];
  return list.filter(isRelease).filter((r) => compareVersions(r.version, version) > 0);
}
