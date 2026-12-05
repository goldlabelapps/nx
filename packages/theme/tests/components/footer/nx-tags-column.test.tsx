import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import React from 'react';
import { UbereduxProvider } from '@goldlabelapps/uberedux';
import { NXTagsColumn } from '../../../src/components/footer/NXTagsColumn';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  usePathname: () => '/',
}));

describe('NXTagsColumn component', () => {
  it('renders Tags heading and top 3 tags with counts', () => {
    const sampleTags = [
      { label: 'AI', slug: 'ai', count: 18 },
      { label: 'Next.js', slug: 'nextjs', count: 14 },
      { label: 'TypeScript', slug: 'typescript', count: 12 },
      { label: 'React', slug: 'react', count: 10 },
      { label: 'Node.js', slug: 'nodejs', count: 8 },
    ];

    render(
      <UbereduxProvider>
        <NXTagsColumn tags={sampleTags} />
      </UbereduxProvider>
    );

    expect(screen.getByRole('heading', { name: 'Tags (5)' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'AI (18)' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Next.js (14)' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'TypeScript (12)' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'React (10)' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Node.js (8)' })).toBeNull();
  });
});
