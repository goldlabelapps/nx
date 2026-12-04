"use client";

import React from 'react';
import type { ProspectTrackerProps } from './types';
import { useProspectTracker } from './useProspectTracker';

export function ProspectTracker({
  enabled = true,
  trackingEndpoint,
  showDevOutput = false,
}: ProspectTrackerProps): React.JSX.Element | null {
  useProspectTracker({ enabled, trackingEndpoint });

  if (!showDevOutput) {
    return null;
  }

  return (
    <div
      style={{
        display: 'none',
      }}
      data-testid="prospect-tracker-active"
      aria-hidden="true"
    />
  );
}
