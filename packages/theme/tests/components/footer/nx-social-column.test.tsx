import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import React from 'react';
import { NXSocialColumn } from '../../../src/components/footer/NXSocialColumn';

describe('NXSocialColumn component', () => {
  it('renders Social heading and default social links', () => {
    render(<NXSocialColumn />);

    expect(screen.getByRole('heading', { name: 'Social' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'GitHub' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Twitter / X' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'YouTube' })).toBeTruthy();
  });
});
