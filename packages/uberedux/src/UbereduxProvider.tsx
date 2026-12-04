'use client';

import { Provider } from 'react-redux';
import { store } from './store';
import type { T_UbereduxProviderProps } from './types';
import { NavigationWatcher } from './AppRouterLink';
import { SiteManifestWatcher } from './SiteManifestWatcher';

export default function UbereduxProvider({
  children,
}: T_UbereduxProviderProps) {
  return (
    <Provider store={store}>
      <NavigationWatcher />
      <SiteManifestWatcher />
      {children}
    </Provider>
  );
}

