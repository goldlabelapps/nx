'use client';

import React, { useContext, useEffect, useTransition } from 'react';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ReactReduxContext } from 'react-redux';
import { navigateWithAppRouter, finishAppRouterNavigation } from './navigation';
import type { AppDispatch } from './types';

export type AppRouterLinkProps = React.ComponentProps<typeof NextLink>;

export const AppRouterLink: React.ForwardRefExoticComponent<
  React.PropsWithoutRef<AppRouterLinkProps> & React.RefAttributes<HTMLAnchorElement>
> = React.forwardRef<HTMLAnchorElement, AppRouterLinkProps>(
  ({ href, onClick, children, ...props }, ref) => {
    const reduxContext = useContext(ReactReduxContext);
    const dispatch = reduxContext?.store?.dispatch as AppDispatch | undefined;
    const router = useRouter();
    const [, startTransition] = useTransition();

    const targetUrl = typeof href === 'string' ? href : href.pathname || '';

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
      if (onClick) {
        onClick(e);
      }

      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      if (targetUrl.startsWith('http://') || targetUrl.startsWith('https://') || targetUrl.startsWith('mailto:')) {
        return;
      }

      if (dispatch && router) {
        e.preventDefault();
        startTransition(() => {
          dispatch(navigateWithAppRouter(targetUrl, router, { replace: props.replace }));
        });
      }
    };

    return (
      <NextLink href={href} ref={ref} onClick={handleClick} {...props}>
        {children}
      </NextLink>
    );
  }
);

AppRouterLink.displayName = 'AppRouterLink';

export function NavigationWatcher() {
  const reduxContext = useContext(ReactReduxContext);
  const dispatch = reduxContext?.store?.dispatch as AppDispatch | undefined;
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== null && dispatch) {
      dispatch(finishAppRouterNavigation());
    }
  }, [pathname, dispatch]);

  return null;
}
