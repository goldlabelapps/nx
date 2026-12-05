import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { UbereduxProvider, store } from '@goldlabelapps/uberedux';
import { NXLiveApps, DEFAULT_LIVE_APPS, isDevEnvironment, isCurrentApp } from '../../../src/components/footer/NXLiveApps';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => '/',
}));

describe('NXLiveApps component', () => {
  it('correctly detects dev vs prod environment by hostname', () => {
    expect(isDevEnvironment('localhost')).toBe(true);
    expect(isDevEnvironment('127.0.0.1')).toBe(true);
    expect(isDevEnvironment('app.local')).toBe(true);
    expect(isDevEnvironment('nx.goldlabel.pro')).toBe(false);
  });

  it('correctly detects current app by origin', () => {
    const app = {
      label: 'NX°',
      dev: { url: 'http://localhost:4525' },
      prod: { url: 'https://nx.goldlabel.pro' },
    };

    expect(isCurrentApp(app, 'http://localhost:4525')).toBe(true);
    expect(isCurrentApp(app, 'https://nx.goldlabel.pro')).toBe(true);
    expect(isCurrentApp(app, 'http://localhost:3000')).toBe(false);
    expect(isCurrentApp(app, 'https://goldlabel.pro')).toBe(false);
  });

  it('renders live app links with target="_self"', () => {
    render(
      <UbereduxProvider>
        <NXLiveApps />
      </UbereduxProvider>
    );

    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    expect(links[0].getAttribute('target')).toBe('_self');
  });

  it('dispatches waiting state to store on link click', () => {
    const preventNavigation = (e: MouseEvent) => e.preventDefault();
    window.addEventListener('click', preventNavigation);

    render(
      <UbereduxProvider>
        <NXLiveApps />
      </UbereduxProvider>
    );

    const link = screen.getAllByRole('link')[0];
    fireEvent.click(link);

    const state = store.getState();
    expect(state.redux?.waiting).toBe(true);
    expect(state.redux?.loadingOverlay).toBe(true);
    expect(state.redux?.navigation?.isNavigating).toBe(true);

    window.removeEventListener('click', preventNavigation);
  });

  it('includes Modern WordPress, Modern Publishing, and Modern Flash in DEFAULT_LIVE_APPS', () => {
    expect(DEFAULT_LIVE_APPS).toHaveLength(3);

    render(
      <UbereduxProvider>
        <NXLiveApps />
      </UbereduxProvider>
    );

    const wpLink = screen.getByRole('link', { name: 'Modern WordPress' });
    expect(wpLink.getAttribute('href')).toBe('https://modern-wordpress.pro/');

    const publishingLink = screen.getByRole('link', { name: 'Modern Publishing' });
    expect(publishingLink.getAttribute('href')).toBe('https://modern-publishing.pro/');

    const flashLink = screen.getByRole('link', { name: 'Modern Flash' });
    expect(flashLink.getAttribute('href')).toBe('https://modern-flash.pro/');
  });
});

