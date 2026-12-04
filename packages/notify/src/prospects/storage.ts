import type { Prospect } from './types';

export const PROSPECT_STORAGE_KEY = 'wolfpack_prospect_session';
export const TRACKED_KEY_PREFIX = 'wolfpack_tracked_';

export function getStoredProspect(): Prospect | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(PROSPECT_STORAGE_KEY) || localStorage.getItem(PROSPECT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Prospect;
  } catch {
    return null;
  }
}

export function saveStoredProspect(prospect: Prospect): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(PROSPECT_STORAGE_KEY, JSON.stringify(prospect));
    localStorage.setItem(PROSPECT_STORAGE_KEY, JSON.stringify(prospect));
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredProspect(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(PROSPECT_STORAGE_KEY);
    localStorage.removeItem(PROSPECT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
