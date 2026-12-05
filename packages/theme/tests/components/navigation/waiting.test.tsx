import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  Waiting,
  NxPreloader,
} from '../../../src/components/navigation/Waiting';
import * as uberedux from '@goldlabelapps/uberedux';
import * as flash from '@goldlabelapps/flash';

vi.mock('@goldlabelapps/uberedux', async () => {
  const actual = await vi.importActual('@goldlabelapps/uberedux');
  return {
    ...actual,
    useSlice: vi.fn(),
  };
});

vi.mock('@goldlabelapps/flash', async () => {
  const actual = await vi.importActual('@goldlabelapps/flash');
  return {
    ...actual,
    twist: vi.fn(() => ({ kill: vi.fn() })),
  };
});

describe('Waiting component', () => {
  it('returns null when redux waiting flag is false or undefined', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({});

    const { container } = render(<Waiting />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders loading dialog with NX° preloader when redux waiting flag is true', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({ waiting: true });

    render(<Waiting />);
    const dialog = screen.getByRole('dialog', { name: 'Loading page' });
    expect(dialog).toBeTruthy();
    expect(screen.getByTestId('nx-preloader')).toBeTruthy();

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

  it('renders light overlay and green NX° mark in light mode', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({ waiting: true });

    render(<Waiting isDark={false} />);
    const dialog = screen.getByRole('dialog', { name: 'Loading page' });
    expect(dialog).toBeTruthy();
    expect(dialog.style.backgroundColor).toBe('rgba(255, 255, 255, 0.8)');

    const preloader = screen.getByTestId('nx-preloader');
    const markGroup = preloader.querySelector('#nx-preloader-mark');
    expect(markGroup?.getAttribute('fill')).toBe('#15803D');
  });

  it('renders dark overlay and green NX° mark in dark mode', () => {
    vi.mocked(uberedux.useSlice).mockReturnValue({ waiting: true });

    render(<Waiting isDark={true} />);
    const dialog = screen.getByRole('dialog', { name: 'Loading page' });
    expect(dialog).toBeTruthy();
    expect(dialog.style.backgroundColor).toBe('rgba(15, 23, 42, 0.85)');

    const preloader = screen.getByTestId('nx-preloader');
    const markGroup = preloader.querySelector('#nx-preloader-mark');
    expect(markGroup?.getAttribute('fill')).toBe('#22C55E');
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

describe('NxPreloader component', () => {
  it('renders NX° SVG mark with light and dark mode green theme fills', () => {
    const { rerender } = render(<NxPreloader size={120} isDark={false} />);
    const preloader = screen.getByTestId('nx-preloader');
    expect(preloader).toBeTruthy();
    expect(preloader.getAttribute('data-flash-effect')).toBe('twist');

    const lightGroup = preloader.querySelector('#nx-preloader-mark');
    expect(lightGroup?.getAttribute('fill')).toBe('#15803D');

    rerender(<NxPreloader size={120} isDark={true} />);
    const darkGroup = preloader.querySelector('#nx-preloader-mark');
    expect(darkGroup?.getAttribute('fill')).toBe('#22C55E');
  });

  it('drives animation via @goldlabelapps/flash twist ActionScript and cleans up on unmount', () => {
    const killMock = vi.fn();
    vi.mocked(flash.twist).mockClear();
    vi.mocked(flash.twist).mockReturnValue({ kill: killMock } as unknown as ReturnType<typeof flash.twist>);

    const { unmount } = render(<NxPreloader size={120} />);
    expect(flash.twist).toHaveBeenCalledTimes(1);

    unmount();
    expect(killMock).toHaveBeenCalledTimes(1);
  });
});
