import { render, screen, cleanup } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { GuideBreadcrumbs } from '../../../src/components/layouts/GuideBreadcrumbs';

vi.mock('@goldlabelapps/uberedux', () => ({
  AppRouterLink: ({ href, children, className }: { href?: string; children?: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

describe('GuideBreadcrumbs', () => {
  beforeEach(() => {
    cleanup();
  });

  it('renders home link and breadcrumb trail items', () => {
    const { container } = render(
      <GuideBreadcrumbs
        items={[
          { label: 'Category', href: '/category', isLast: false },
          { label: 'Current Guide', href: '/category/guide', isLast: true },
        ]}
      />
    );

    expect(screen.getByLabelText('Breadcrumb')).toBeTruthy();

    const homeLink = container.querySelector('a[href="/"]');
    expect(homeLink?.textContent).toContain('Home');

    const categoryLink = container.querySelector('a[href="/category"]');
    expect(categoryLink?.textContent).toBe('Category');

    const lastSpan = container.querySelector('span.font-semibold');
    expect(lastSpan?.textContent).toBe('Current Guide');
  });

  it('supports custom home label and href', () => {
    const { container } = render(
      <GuideBreadcrumbs
        homeHref="/custom-home"
        homeLabel="Overview"
        items={[{ label: 'Step 1', href: '/step-1', isLast: true }]}
      />
    );

    const homeLink = container.querySelector('a[href="/custom-home"]');
    expect(homeLink?.textContent).toContain('Overview');
  });
});
