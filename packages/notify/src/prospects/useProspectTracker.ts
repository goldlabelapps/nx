"use client";

import { useEffect } from 'react';
import { isAutomatedCrawlerOrBot } from './botFilter';
import { saveStoredProspect } from './storage';
import { trackCurrentProspectContact, trackProspectVisit } from './tracker';
import type { UseProspectTrackerOptions } from './types';

export function useProspectTracker(options: UseProspectTrackerOptions = {}): void {
  const { enabled = true, trackingEndpoint } = options;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    // 1. Global contact button click interceptor (WhatsApp or Email)
    const handleDocumentClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a, button');
      if (!target) return;

      const href = target.getAttribute('href') || '';
      const text = (target.textContent || '').toLowerCase();
      const aria = (target.getAttribute('aria-label') || '').toLowerCase();
      const dataChannel = target.getAttribute('data-contact-channel');

      if (
        dataChannel === 'whatsapp' ||
        href.includes('wa.me') ||
        href.includes('whatsapp.com') ||
        text.includes('whatsapp') ||
        aria.includes('whatsapp')
      ) {
        void trackCurrentProspectContact({
          channel: 'whatsapp',
          target: href || undefined,
          label: target.getAttribute('aria-label') || target.textContent?.trim().slice(0, 60) || 'WhatsApp Click',
          endpoint: trackingEndpoint,
        });
      } else if (
        dataChannel === 'email' ||
        href.startsWith('mailto:') ||
        text.includes('email enquiry') ||
        text.includes('say hi') ||
        aria.includes('email')
      ) {
        void trackCurrentProspectContact({
          channel: 'email',
          target: href.replace(/^mailto:/i, '') || undefined,
          label: target.getAttribute('aria-label') || target.textContent?.trim().slice(0, 60) || 'Email Click',
          endpoint: trackingEndpoint,
        });
      }
    };

    document.addEventListener('click', handleDocumentClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleDocumentClick, { capture: true });
    };
  }, [enabled, trackingEndpoint]);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let searchParams: URLSearchParams;
    try {
      searchParams = new URLSearchParams(window.location.search);
    } catch {
      return;
    }

    const pid = searchParams.get('pid') || searchParams.get('p');
    const eid = searchParams.get('eid') || searchParams.get('e');
    const name = searchParams.get('name') || searchParams.get('prospectName');
    const company = searchParams.get('company') || searchParams.get('org');
    const role = searchParams.get('role');
    const email = searchParams.get('email');

    if (pid || name || company) {
      saveStoredProspect({
        id: pid || 'session_prospect',
        ...(name ? { name } : {}),
        ...(company ? { company } : {}),
        ...(role ? { role } : {}),
        ...(email ? { email } : {}),
      });

      if (!pid) return;

      // Abort immediately if automated bot / security crawler
      if (isAutomatedCrawlerOrBot()) return;

      let hasFired = false;
      let dwellTimer: ReturnType<typeof setTimeout> | null = null;

      const triggerVerifiedVisit = (interactionType: string) => {
        if (hasFired) return;
        hasFired = true;

        if (dwellTimer) {
          clearTimeout(dwellTimer);
          dwellTimer = null;
        }

        cleanupListeners();

        void trackProspectVisit(pid, eid, {
          verified: true,
          human: true,
          interactionType,
          endpoint: trackingEndpoint,
        });
      };

      const handleUserInteraction = (e: Event) => {
        triggerVerifiedVisit(e.type);
      };

      const interactionEvents = [
        'pointerdown',
        'touchstart',
        'scroll',
        'keydown',
        'mousemove',
      ];

      const addListeners = () => {
        interactionEvents.forEach((evt) => {
          window.addEventListener(evt, handleUserInteraction, {
            once: true,
            passive: true,
          });
        });
      };

      const cleanupListeners = () => {
        interactionEvents.forEach((evt) => {
          window.removeEventListener(evt, handleUserInteraction);
        });
      };

      // In unit test environment, fire visit immediately
      if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') {
        triggerVerifiedVisit('test_environment');
        return;
      }

      // If document is currently pre-rendering, wait until it transitions to visible
      if (typeof document !== 'undefined' && (document.visibilityState as string) === 'prerender') {
        const handleVisibilityChange = () => {
          if ((document.visibilityState as string) !== 'prerender') {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            addListeners();
            dwellTimer = setTimeout(() => {
              triggerVerifiedVisit('dwell');
            }, 1500);
          }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => {
          document.removeEventListener('visibilitychange', handleVisibilityChange);
          cleanupListeners();
          if (dwellTimer) clearTimeout(dwellTimer);
        };
      }

      addListeners();

      // Dwell verification: if an actual real user is viewing the page for 1.5 seconds,
      // verify human presence even before they move the mouse or scroll
      dwellTimer = setTimeout(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
          triggerVerifiedVisit('dwell');
        }
      }, 1500);

      return () => {
        cleanupListeners();
        if (dwellTimer) clearTimeout(dwellTimer);
      };
    }
  }, [enabled, trackingEndpoint]);
}
