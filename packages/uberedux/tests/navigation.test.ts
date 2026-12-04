import assert from 'node:assert/strict';
import test from 'node:test';
import { store, resetUberedux } from '../src/store';
import { navigateWithAppRouter, finishAppRouterNavigation } from '../src/navigation';

test('navigateWithAppRouter thunk sets loading, targetPath, and history', () => {
  store.dispatch(resetUberedux());

  const mockRouter = {
    pushCalls: [] as string[],
    push(url: string) {
      this.pushCalls.push(url);
    },
  };

  store.dispatch(navigateWithAppRouter('/about', mockRouter));

  const state = store.getState().redux.navigation;
  assert.equal(state.isNavigating, true);
  assert.equal(state.targetPath, '/about');
  assert.deepEqual(state.history, ['/about']);
  assert.deepEqual(mockRouter.pushCalls, ['/about']);
  assert.equal(store.getState().redux.loadingOverlay, true);
  assert.equal(store.getState().redux.waiting, true);

  store.dispatch(finishAppRouterNavigation());
  const updatedState = store.getState().redux.navigation;
  assert.equal(updatedState.isNavigating, false);
  assert.equal(updatedState.targetPath, null);
  assert.deepEqual(updatedState.history, ['/about']);
  assert.equal(store.getState().redux.loadingOverlay, false);
  assert.equal(store.getState().redux.waiting, false);
});

test('navigateWithAppRouter accumulates user history over multiple navigations', () => {
  store.dispatch(resetUberedux());

  const mockRouter = {
    push(_url: string) {},
  };

  store.dispatch(navigateWithAppRouter('/home', mockRouter));
  store.dispatch(navigateWithAppRouter('/dashboard', mockRouter));
  store.dispatch(navigateWithAppRouter('/settings', mockRouter));

  const state = store.getState().redux.navigation;
  assert.deepEqual(state.history, ['/home', '/dashboard', '/settings']);
});
