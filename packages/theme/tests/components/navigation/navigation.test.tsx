import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Breadcrumb from '../../../src/design-system/components/navigation/Breadcrumb/Breadcrumb';
import Share from '../../../src/design-system/components/navigation/Share/Share';
import SiteNav from '../../../src/design-system/components/navigation/SiteNav/SiteNav';
import { LayoutActions } from '../../../src/components/navigation/LayoutActions';
import { Header } from '../../../src/components/navigation/Header';

describe('site navigation', () => {
  it('renders breadcrumb trail with current page marker', () => {
    const { container } = render(
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Docs', href: '/docs' },
          { label: 'Navigation' },
        ]}
      />
    );

    expect(screen.getByLabelText('Breadcrumb')).toBeTruthy();
    expect(container.querySelector('nav.site-breadcrumbs a[href="/"]')?.textContent).toBe('Home');
    expect(container.querySelector('nav.site-breadcrumbs span[aria-current="page"]')?.textContent).toBe('Navigation');
  });

  it('renders flat and nested items', async () => {
    const originalPath = window.location.pathname;
    window.history.pushState({}, '', '/features');

    try {
      render(
        <SiteNav
          items={[
            { title: 'Home', slug: '/' },
            {
              title: 'Features',
              slug: '/features',
              children: [
                { title: 'Design System', slug: '/features/design-system' },
                { title: 'Storybook', slug: '/features/storybook' },
              ],
            },
          ]}
        />
      );

      expect(screen.queryByRole('button', { name: 'Home' })).toBeNull();
      expect(screen.getByRole('button', { name: 'Features' })).toBeTruthy();
      expect(await screen.findByRole('button', { name: 'Design System' })).toBeTruthy();
      expect(await screen.findByRole('button', { name: 'Storybook' })).toBeTruthy();
    } finally {
      window.history.pushState({}, '', originalPath);
    }
  });

  it('calls navigateTo with path and item when clicked', () => {
    const navigateTo = vi.fn();

    const { container } = render(
      <SiteNav
        navigateTo={navigateTo}
        items={[
          { title: 'Home', slug: '/' },
          { title: 'Docs', path: '/docs' },
        ]}
      />
    );

    expect(within(container).queryByRole('button', { name: 'Home' })).toBeNull();

    fireEvent.click(within(container).getByRole('button', { name: 'Docs' }));
    expect(navigateTo).toHaveBeenCalledWith('/docs', { title: 'Docs', path: '/docs' });
  });

  it('renders share actions and copies the provided url', async () => {
    const originalClipboard = navigator.clipboard;
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
      writable: true,
    });

    try {
      const { unmount } = render(
        <Share
          url="https://nx.dev/design-system/share"
          title="NX Design System"
          description="Reusable navigation primitives."
        />
      );

      fireEvent.click(screen.getByRole('button', { name: 'Open share menu' }));

      expect(await screen.findByRole('menu', { name: 'Share menu' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Share on X/Twitter' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Share on Facebook' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Share on LinkedIn' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Share on WhatsApp' })).toBeTruthy();

      fireEvent.click(screen.getByRole('button', { name: 'Copy link' }));

      expect(writeText).toHaveBeenCalledWith('https://nx.dev/design-system/share');
      expect((await screen.findByRole('status')).textContent).toContain('Copied https://nx.dev/design-system/share to clipboard.');

      // Unmount to trigger Share cleanup and clear pending timeout callbacks.
      unmount();
    } finally {
      Object.defineProperty(navigator, 'clipboard', {
        value: originalClipboard,
        configurable: true,
        writable: true,
      });
    }
  });

  it('renders LayoutActions and extraActions slot', () => {
    const setMobileMenuOpen = vi.fn();
    const { container } = render(
      <LayoutActions
        mobileMenuOpen={false}
        setMobileMenuOpen={setMobileMenuOpen}
        extraActions={<span data-testid="extra-action">Custom Action</span>}
      />
    );

    const actionContainer = container.firstElementChild as HTMLElement;
    expect(actionContainer).toBeTruthy();
    expect(screen.getByTestId('extra-action')).toBeTruthy();
  });

  it('renders Header with optional slot props without breaking', () => {
    const { container } = render(
      <Header
        leftSlot={<span data-testid="left-slot">Left Slot</span>}
        rightSlot={<span data-testid="right-slot">Right Slot</span>}
        extraActions={<span data-testid="header-extra">Extra Action</span>}
      />
    );

    expect(container.querySelector('header')).toBeTruthy();
    expect(screen.getByTestId('left-slot')).toBeTruthy();
    expect(screen.getByTestId('right-slot')).toBeTruthy();
    expect(screen.getByTestId('header-extra')).toBeTruthy();
  });
});