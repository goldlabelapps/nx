export interface BasicEmailTemplateProps {
  heading?: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
  productName?: string;
  practitionerName?: string;
  practitionerAvatarUrl?: string;
  clinicName?: string;
  websiteUrl?: string;
  websiteLabel?: string;
  sentUsingUrl?: string;
  sentUsingLabel?: string;
}

export interface ShareEmailTemplateProps {
  url: string;
  title?: string;
  description?: string;
  message?: string;
  senderEmail?: string;
  senderName?: string;
  recipientEmail?: string;
  ctaLabel?: string;
  productName?: string;
  websiteUrl?: string;
  websiteLabel?: string;
  sentUsingUrl?: string;
  sentUsingLabel?: string;
  logoUrl?: string;
  licensingUrl?: string;
  licensingLabel?: string;
}

import type { NewUserEmailTemplateProps } from './templates/newUserEmailTemplate';
import type {
  DefaultLightEmailTemplateProps,
  ProspectEmailTemplateProps,
} from './templates/defaultLightEmailTemplate';
import type { PromoShareEmailTemplateProps } from './templates/promoShareEmailTemplate';

export interface EmailPayload {
  to: string | string[];
  subject: string;
  body?: string;
  message?: string;
  icon?: string;
  avatar?: string;
  html?: string;
  text?: string;
  template?:
    | 'basic'
    | 'share'
    | 'newUser'
    | 'defaultLight'
    | 'default-light'
    | 'prospect'
    | 'promoShare'
    | 'promo-share'
    | 'promo'
    | string;
  templateProps?:
    | BasicEmailTemplateProps
    | ShareEmailTemplateProps
    | NewUserEmailTemplateProps
    | DefaultLightEmailTemplateProps
    | ProspectEmailTemplateProps
    | PromoShareEmailTemplateProps
    | Record<string, unknown>;
  from?: string;
}

export interface SendTemplatedEmailOptions {
  apiKey?: string;
  payload: EmailPayload;
  defaultSenderName?: string;
  fromAddress?: string;
}

