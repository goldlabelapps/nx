import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  Waiting,
  GoldlabelFavicon,
} from '../../../src/components/navigation/Waiting';
import * as uberedux from '@goldlabelapps/uberedux';

vi.mock('@goldlabelapps/uberedux', async () => {
  const actual = await vi.importActual('@goldlabelapps/uberedux');
  return {
    ...actual,
    useSlice: vi.fn(),
  };
});

describe('Waiting component', () => {
  it('returns null when redux waiting flag is false or undefined', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({});

    const { container } = render(<Waiting />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders loading dialog with Goldlabel favicon when redux waiting flag is true', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({ waiting: true });

    render(<Waiting />);
    const dialog = screen.getByRole('dialog', { name: 'Loading page' });
    expect(dialog).toBeTruthy();
    expect(screen.getByTestId('goldlabel-favicon')).toBeTruthy();

    // Verify blocking styling & highest z-index
    expect(dialog.style.zIndex).toBe('2147483647');
    expect(dialog.style.position).toBe('fixed');
    expect(dialog.style.pointerEvents).toBe('all');
  });

  it('renders custom children when provided', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({ waiting: true });

    render(
      <Waiting>
        <div data-testid="custom-spinner">Custom Spinner</div>
      </Waiting>
    );
    expect(screen.getByTestId('custom-spinner')).toBeTruthy();
  });

  it('renders light overlay and dark foundation logo in light mode', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({ waiting: true });

    render(<Waiting isDark={false} />);
    const dialog = screen.getByRole('dialog', { name: 'Loading page' });
    expect(dialog).toBeTruthy();
    expect(dialog.style.backgroundColor).toBe('rgba(255, 255, 255, 0.8)');

    const favicon = screen.getByTestId('goldlabel-favicon');
    const path = favicon.querySelector('path');
    expect(path?.getAttribute('fill')).toBe('#0F172A');
  });

  it('renders dark overlay and white foundation logo in dark mode', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({ waiting: true });

    render(<Waiting isDark={true} />);
    const dialog = screen.getByRole('dialog', { name: 'Loading page' });
    expect(dialog).toBeTruthy();
    expect(dialog.style.backgroundColor).toBe('rgba(15, 23, 42, 0.85)');

    const favicon = screen.getByTestId('goldlabel-favicon');
    const path = favicon.querySelector('path');
    expect(path?.getAttribute('fill')).toBe('#F8FAFC');
  });

  it('renders conditionally according to mode using function children', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({ waiting: true });

    render(
      <Waiting isDark={false}>
        {({ isDark }) => (
          <div data-testid="mode-child">{isDark ? 'dark-logo' : 'light-logo'}</div>
        )}
      </Waiting>
    );
    expect(screen.getByTestId('mode-child').textContent).toBe('light-logo');
  });
});

describe('GoldlabelFavicon component', () => {
  it('renders SVG precision core glyph with correct fills in light and dark mode', () => {
    const { rerender } = render(<GoldlabelFavicon size={48} isDark={false} />);
    const faviconLight = screen.getByTestId('goldlabel-favicon');
    expect(faviconLight).toBeTruthy();
    const lightPath = faviconLight.querySelector('path');
    expect(lightPath?.getAttribute('fill')).toBe('#0F172A');
    const lightCore = faviconLight.querySelector('polygon');
    expect(lightCore?.getAttribute('fill')).toBe('#15868F');

    rerender(<GoldlabelFavicon size={48} isDark={true} />);
    const darkPath = faviconLight.querySelector('path');
    expect(darkPath?.getAttribute('fill')).toBe('#F8FAFC');
    const darkCore = faviconLight.querySelector('polygon');
    expect(darkCore?.getAttribute('fill')).toBe('#15868F');
  });

  it('periodically spins the outer circle without moving the inner element', () => {
    render(<GoldlabelFavicon size={76} />);
    const favicon = screen.getByTestId('goldlabel-favicon');
    const outerRing = favicon.querySelector('path');
    const innerCore = favicon.querySelector('polygon');

    expect(outerRing).toBeTruthy();
    expect(innerCore).toBeTruthy();

    // Outer circle has periodic spin animation and center transform-origin
    expect(outerRing?.style.animation).toContain('goldlabelRingSpin');
    expect(outerRing?.style.transformOrigin).toBe('center');
    expect(outerRing?.style.transformBox).toBe('fill-box');

    // Inner element remains stationary (no animation or transform applied)
    expect(innerCore?.style.animation).toBeFalsy();
    expect(innerCore?.style.transform).toBeFalsy();
  });
});
