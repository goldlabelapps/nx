'use client';

import { useEffect } from 'react';
import { useDispatch } from './hooks/useDispatch';
import { setUbereduxKey } from './store';

export function SiteManifestWatcher() {
  const dispatch = useDispatch();

  useEffect(() => {
    let isMounted = true;

    const fetchManifest = async () => {
      dispatch(
        setUbereduxKey({
          key: 'siteManifest.isLoading',
          value: true,
        }),
      );

      try {
        const response = await fetch('/site-manifest.json');
        if (!response.ok) {
          throw new Error(`Failed to load site-manifest.json: ${response.statusText}`);
        }
        const data = await response.json();
        if (isMounted) {
          dispatch(
            setUbereduxKey({
              key: 'siteManifest',
              value: {
                data,
                isLoading: false,
                isLoaded: true,
                error: null,
              },
            }),
          );
        }
      } catch (err: unknown) {
        if (isMounted) {
          const errorMessage = err instanceof Error ? err.message : 'Unknown error';
          dispatch(
            setUbereduxKey({
              key: 'siteManifest',
              value: {
                data: null,
                isLoading: false,
                isLoaded: false,
                error: errorMessage,
              },
            }),
          );
        }
      }
    };

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const handle = (
        window as unknown as { requestIdleCallback: (cb: () => void) => number }
      ).requestIdleCallback(() => {
        fetchManifest();
      });
      return () => {
        isMounted = false;
        if ('cancelIdleCallback' in window) {
          (
            window as unknown as { cancelIdleCallback: (id: number) => void }
          ).cancelIdleCallback(handle);
        }
      };
    } else {
      const timer = setTimeout(() => {
        fetchManifest();
      }, 0);
      return () => {
        isMounted = false;
        clearTimeout(timer);
      };
    }
  }, [dispatch]);

  return null;
}
