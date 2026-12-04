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

  it('includes Dementia in DEFAULT_LIVE_APPS with correct production and dev URLs', () => {
    const dementiaApp = DEFAULT_LIVE_APPS.find((app) => app.label === 'Dementia');
    expect(dementiaApp).toBeDefined();
    expect(dementiaApp?.prod?.url).toBe('https://dementia.goldlabel.pro');
    expect(dementiaApp?.dev?.url).toBe('http://localhost:3008');

    render(
      <UbereduxProvider>
        <NXLiveApps />
      </UbereduxProvider>
    );

    const dementiaLink = screen.getByRole('link', { name: 'Dementia' });
    expect(dementiaLink).toBeDefined();
    expect(dementiaLink.getAttribute('href')).toBe('http://localhost:3008');
  });
});

