"use client";

import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { isAutomatedCrawlerOrBot } from './botFilter';
import { PROSPECT_STORAGE_KEY, saveStoredProspect } from './storage';
import { interpolateProspectCopy, trackProspectVisit } from './tracker';
import type { Prospect, UseProspectReturn } from './types';

let cachedRaw: string | null = null;
let cachedProspect: Prospect | null = null;

function getCachedStoredProspect(): Prospect | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      sessionStorage.getItem(PROSPECT_STORAGE_KEY) ||
      localStorage.getItem(PROSPECT_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedProspect = null;
      return null;
    }
    if (raw === cachedRaw) {
      return cachedProspect;
    }
    cachedRaw = raw;
    cachedProspect = JSON.parse(raw) as Prospect;
    return cachedProspect;
  } catch {
    return null;
  }
}

const emptySubscribe = () => () => {};

export function useProspect(): UseProspectReturn {
  const queryProspect: Prospect | null = useMemo(() => {
    if (typeof window === 'undefined') return null;
    let params: URLSearchParams;
    try {
      params = new URLSearchParams(window.location.search);
    } catch {
      return null;
    }

    const pid = params.get('pid') || params.get('p');
    const name = params.get('name') || params.get('prospectName');
    const company = params.get('company') || params.get('org');
    const role = params.get('role');
    const email = params.get('email');

    if (pid || name || company) {
      return {
        id: pid || 'session_prospect',
        ...(name ? { name } : {}),
        ...(company ? { company } : {}),
        ...(role ? { role } : {}),
        ...(email ? { email } : {}),
      };
    }
    return null;
  }, []);

  const storedProspect = useSyncExternalStore(
    emptySubscribe,
    getCachedStoredProspect,
    () => null
  );

  useEffect(() => {
    if (queryProspect) {
      saveStoredProspect(queryProspect);
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const pid = params.get('pid') || params.get('p');
        const eid = params.get('eid') || params.get('e');
        if (pid && !isAutomatedCrawlerOrBot()) {
          void trackProspectVisit(pid, eid, { verified: true, human: true });
        }
      }
    }
  }, [queryProspect]);

  const prospect = queryProspect ?? storedProspect;

  const interpolate = (template?: string): string => {
    if (!template) return '';
    return interpolateProspectCopy(template, prospect);
  };

  return {
    prospect,
    isPersonalized: Boolean(prospect?.name || prospect?.company || prospect?.id),
    interpolate,
  };
}
