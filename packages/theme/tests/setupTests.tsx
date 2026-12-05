import React from 'react';
import { vi } from 'vitest';

const mockNavigation = {
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
  useSelectedLayoutSegment: () => null,
  useSelectedLayoutSegments: () => [],
};

vi.mock('next/navigation', () => mockNavigation);

vi.mock('@goldlabelapps/uberedux', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@goldlabelapps/uberedux')>();
  return {
    ...actual,
    AppRouterLink: React.forwardRef<
      HTMLAnchorElement,
      React.AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string | { pathname?: string } }
    >(function MockLink(
      { href, children, onClick, ...props },
      ref
    ) {
      const targetUrl = typeof href === 'string' ? href : href?.pathname || '';
      return (
        <a
          ref={ref}
          href={targetUrl}
          onClick={(e) => {
            if (onClick) onClick(e);
          }}
          {...props}
        >
          {children}
        </a>
      );
    }),
  };
});
