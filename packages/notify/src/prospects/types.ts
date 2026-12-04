export interface Prospect {
  id: string; // pid (e.g. "pros_123" or Firestore ID)
  name?: string;
  company?: string;
  role?: string;
  email?: string;
  tags?: string[];
  metadata?: Record<string, unknown>;
}

export interface ProspectTrackingPayload {
  pid: string;
  eid?: string | null;
  targetUrl: string;
  action?: string;
  verified?: boolean;
  human?: boolean;
  interaction?: string;
  fingerprintId?: string;
  prospectName?: string;
  company?: string;
}

export interface TrackVisitOptions {
  verified?: boolean;
  human?: boolean;
  interactionType?: string;
  endpoint?: string;
}

export interface TrackContactOptions {
  channel: 'whatsapp' | 'email' | 'phone' | 'contact_form';
  label?: string;
  target?: string;
  message?: string;
  endpoint?: string;
}

export interface UseProspectTrackerOptions {
  enabled?: boolean;
  trackingEndpoint?: string;
  onVisitTracked?: (payload: ProspectTrackingPayload) => void;
  onContactTracked?: (options: TrackContactOptions) => void;
}

export interface ProspectTrackerProps extends UseProspectTrackerOptions {
  showDevOutput?: boolean;
}

export interface UseProspectReturn {
  prospect: Prospect | null;
  isPersonalized: boolean;
  interpolate: (template?: string) => string;
}
