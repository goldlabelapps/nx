import type { SocialLinkItem } from "./NXSocialColumn";
import type { ContactLinkItem } from "./NXContactColumn";

export type FooterConfigInput = {
  footer?: {
    socialLinks?: SocialLinkItem[];
    contactLinks?: ContactLinkItem[];
    address?: string;
  };
  socialLinks?: SocialLinkItem[];
  contactLinks?: ContactLinkItem[];
  social?: {
    github?: string;
    twitter?: string;
    twitterHandle?: string;
    linkedin?: string;
    youtube?: string;
    instagram?: string;
    facebook?: string;
    flickr?: string;
  };
  founder?: {
    name?: string;
    email?: string;
  };
  email?: string;
  contact?: {
    email?: string;
    phone?: string;
  };
  phone?: string;
  address?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} & Record<string, any>;

export function resolveAppSocialLinks(nxConfig: FooterConfigInput): SocialLinkItem[] {
  if (nxConfig?.footer?.socialLinks && nxConfig.footer.socialLinks.length > 0) {
    return nxConfig.footer.socialLinks;
  }
  if (nxConfig?.socialLinks && nxConfig.socialLinks.length > 0) {
    return nxConfig.socialLinks;
  }

  const items: SocialLinkItem[] = [];
  const social = nxConfig?.social || {};

  if (social.github) {
    items.push({ label: "GitHub", href: social.github, external: true });
  }
  if (social.twitter || social.twitterHandle) {
    const handle = social.twitter || (social.twitterHandle ? `https://x.com/${social.twitterHandle.replace(/^@/, "")}` : undefined);
    if (handle) items.push({ label: "Twitter / X", href: handle, external: true });
  }
  if (social.facebook) {
    items.push({ label: "Facebook", href: social.facebook, external: true });
  }
  if (social.linkedin) {
    items.push({ label: "LinkedIn", href: social.linkedin, external: true });
  }
  if (social.youtube) {
    items.push({ label: "YouTube", href: social.youtube, external: true });
  }
  if (social.instagram) {
    items.push({ label: "Instagram", href: social.instagram, external: true });
  }
  if (social.flickr) {
    items.push({ label: "Flickr", href: social.flickr, external: true });
  }

  return items;
}

export function resolveAppContactLinks(nxConfig: FooterConfigInput): ContactLinkItem[] {
  const items: ContactLinkItem[] = [];

  // Explicit contactLinks takes precedence if provided
  if (nxConfig?.footer?.contactLinks && nxConfig.footer.contactLinks.length > 0) {
    return nxConfig.footer.contactLinks.slice(0, 5);
  }
  if (nxConfig?.contactLinks && nxConfig.contactLinks.length > 0) {
    return nxConfig.contactLinks.slice(0, 5);
  }

  // Founder info
  if (nxConfig?.founder?.name) {
    items.push({
      label: nxConfig.founder.name,
      href: nxConfig.founder.email ? `mailto:${nxConfig.founder.email}` : "/#contact",
      external: Boolean(nxConfig.founder.email),
    });
  }
  if (nxConfig?.founder?.email && !nxConfig?.founder?.name) {
    items.push({ label: nxConfig.founder.email, href: `mailto:${nxConfig.founder.email}`, external: true });
  } else if (!nxConfig?.founder?.name && nxConfig?.email) {
    items.push({ label: nxConfig.email, href: `mailto:${nxConfig.email}`, external: true });
  } else if (!nxConfig?.founder?.name && nxConfig?.contact?.email) {
    items.push({ label: nxConfig.contact.email, href: `mailto:${nxConfig.contact.email}`, external: true });
  }

  // Phone info
  const phone = nxConfig?.phone || nxConfig?.contact?.phone;
  if (phone) {
    items.push({ label: phone, href: `tel:${phone.replace(/\s+/g, "")}`, external: true });
  }

  // Address info
  const address = nxConfig?.footer?.address || nxConfig?.address;
  if (address) {
    items.push({ label: address, href: "/#contact", external: false });
  }

  return items.slice(0, 5);
}
