'use client';

import * as React from 'react';
import { AppRouterLink as NextLink } from '@goldlabelapps/uberedux';
import { Button as MuiButton, Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Icon, { type IconName } from '../../design-system/components/icons/Icon/Icon';

export interface PageLinkShortcodeProps {
  url?: string;
  href?: string;
  icon?: string;
  iconAlign?: 'left' | 'right';
  title?: string;
  description?: string;
  variant?: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'inherit';
}

export type PageLinkProps = PageLinkShortcodeProps;

export function PageLink({
  url,
  href,
  icon,
  iconAlign,
  title,
  description,
  variant = 'outlined',
  color = 'primary',
}: PageLinkProps) {
  const theme = useTheme();
  const targetUrl = url || href || '#';
  const isExternal = /^https?:\/\//.test(targetUrl);

  const isRightAlign = iconAlign === 'right' || (icon === 'right' && !iconAlign);
  const iconName = icon === 'right' ? 'right' : icon;
  const iconElement = iconName ? <Icon icon={iconName as IconName} color={color === 'inherit' ? 'inherit' : color} /> : null;

  const isContained = variant === 'contained';

  return (
    <MuiButton
      component={NextLink}
      href={targetUrl}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      variant={variant}
      color={color}
      startIcon={!isRightAlign ? iconElement : undefined}
      endIcon={isRightAlign ? iconElement : undefined}
      sx={{
        my: 1.5,
        py: 1.25,
        px: 2,
        borderRadius: theme.shape?.borderRadius ? `${Number(theme.shape.borderRadius) * 2}px` : '6px',
        textTransform: 'none',
        justifyContent: 'flex-start',
        textAlign: 'left',
        width: '100%',
        maxWidth: '600px',
        display: 'inline-flex',
        alignItems: 'center',
        lineHeight: 1.4,
        textDecoration: 'none',
        backgroundColor: isContained ? undefined : theme.palette.background.paper,
        borderColor: variant === 'outlined' ? theme.palette.divider || theme.palette.primary.main : undefined,
        color: isContained ? 'primary.contrastText' : 'text.primary',
        '&:hover': {
          textDecoration: 'none',
          backgroundColor: isContained ? undefined : theme.palette.action.hover,
          borderColor: variant === 'outlined' ? theme.palette.primary.main : undefined,
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', textAlign: 'left', minWidth: 0, flex: 1 }}>
        {title && (
          <Typography
            component="span"
            variant="subtitle1"
            sx={{
              fontWeight: 600,
              lineHeight: 1.3,
              color: isContained ? 'inherit' : 'text.primary',
            }}
          >
            {title}
          </Typography>
        )}
        {description && (
          <Typography
            component="span"
            variant="body2"
            sx={{
              lineHeight: 1.3,
              mt: title ? 0.25 : 0,
              color: isContained ? 'inherit' : 'text.secondary',
              opacity: isContained ? 0.85 : 1,
            }}
          >
            {description}
          </Typography>
        )}
        {!title && !description && (
          <Typography
            component="span"
            variant="button"
            sx={{
              color: isContained ? 'inherit' : 'text.primary',
            }}
          >
            {targetUrl}
          </Typography>
        )}
      </Box>
    </MuiButton>
  );
}

export const PageLinkShortcode = PageLink;
export default PageLink;


