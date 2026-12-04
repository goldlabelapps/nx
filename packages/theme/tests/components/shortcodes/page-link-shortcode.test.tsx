import { render, screen, cleanup } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import PageLinkShortcode from '../../../src/components/shortcodes/PageLinkShortcode';
import RenderMarkdown from '../../../src/components/RenderMarkdown';

vi.mock('@goldlabelapps/uberedux', () => ({
  AppRouterLink: ({ href, children, className }: { href?: string; children?: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

describe('PageLinkShortcode', () => {
  beforeEach(() => {
    cleanup();
  });

  it('renders a button link with title, description, and icon', () => {
    const { getByRole } = render(
      <PageLinkShortcode
        url="/characters/wei-zang"
        icon="virus"
        title="As far back as I can remember I knew that if I played by the rules I'd lose."
        description="This is my story. Some of it is true"
      />
    );

    const link = getByRole('link');
    expect(link.getAttribute('href')).toBe('/characters/wei-zang');
    expect(screen.getByText("As far back as I can remember I knew that if I played by the rules I'd lose.")).toBeTruthy();
    expect(screen.getByText('This is my story. Some of it is true')).toBeTruthy();
  });


  it('renders correctly within RenderMarkdown when shortcode format is passed', () => {
    const markdownText = `[PageLink url="/characters/wei-zang" icon="virus" title="As far back as I can remember I knew that if I played by the rules I'd lose." description="This is my story. Some of it is true"]`;

    const { getByRole } = render(<RenderMarkdown>{markdownText}</RenderMarkdown>);

    const link = getByRole('link');
    expect(link.getAttribute('href')).toBe('/characters/wei-zang');
    expect(screen.getByText("As far back as I can remember I knew that if I played by the rules I'd lose.")).toBeTruthy();
    expect(screen.getByText('This is my story. Some of it is true')).toBeTruthy();
  });

});
