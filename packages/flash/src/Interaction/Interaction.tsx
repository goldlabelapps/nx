'use client';

import React, { useEffect, useCallback, useRef } from 'react';
import {
  FLASH_KEYSTROKE_EVENT,
  FLASH_TAP_EVENT,
  type KeyStrokeEventDetail,
  type TapEventDetail,
  type KeyStrokeListenerOptions,
  type TapListenerOptions,
  type FlashInteractionProps,
} from './types';

export { FLASH_KEYSTROKE_EVENT, FLASH_TAP_EVENT };

/**
 * Determine whether an event target is an interactive form element or editable surface.
 */
export function isInputElement(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object' || !('tagName' in target)) {
    return false;
  }
  const el = target as HTMLElement;
  const tagName = el.tagName?.toUpperCase();
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return true;
  }
  return Boolean(el.isContentEditable);
}

/**
 * Normalise coordinate values safely between 0.0 and 1.0.
 */
function normaliseRatio(value: number, total: number): number {
  if (total <= 0 || !Number.isFinite(value)) return 0;
  const ratio = value / total;
  return Math.min(1, Math.max(0, ratio));
}

/**
 * Dispatch a keystroke event onto the target (defaults to window).
 */
export function dispatchKeyStroke(
  input: KeyboardEvent | Partial<KeyStrokeEventDetail>,
  target?: EventTarget | null,
): void {
  if (typeof window === 'undefined') return;

  const eventTarget = target || window;
  let detail: KeyStrokeEventDetail;

  if ('key' in input && typeof (input as KeyboardEvent).preventDefault === 'function') {
    const kbEvent = input as KeyboardEvent;
    const isInput = isInputElement(kbEvent.target);
    const targetEl = kbEvent.target as HTMLElement | null;

    detail = {
      key: kbEvent.key,
      code: kbEvent.code,
      altKey: kbEvent.altKey,
      ctrlKey: kbEvent.ctrlKey,
      metaKey: kbEvent.metaKey,
      shiftKey: kbEvent.shiftKey,
      repeat: kbEvent.repeat,
      type: (kbEvent.type as 'keydown' | 'keyup') || 'keydown',
      isInput,
      targetTagName: targetEl?.tagName?.toLowerCase(),
      timestamp: kbEvent.timeStamp || Date.now(),
    };
  } else {
    const partial = input as Partial<KeyStrokeEventDetail>;
    detail = {
      key: partial.key || '',
      code: partial.code || '',
      altKey: Boolean(partial.altKey),
      ctrlKey: Boolean(partial.ctrlKey),
      metaKey: Boolean(partial.metaKey),
      shiftKey: Boolean(partial.shiftKey),
      repeat: Boolean(partial.repeat),
      type: partial.type || 'keydown',
      isInput: Boolean(partial.isInput),
      targetTagName: partial.targetTagName,
      timestamp: partial.timestamp || Date.now(),
    };
  }

  const customEvent = new CustomEvent<KeyStrokeEventDetail>(FLASH_KEYSTROKE_EVENT, {
    detail,
    bubbles: true,
    cancelable: true,
  });

  eventTarget.dispatchEvent(customEvent);
}

/**
 * Dispatch a viewport tap or click event onto the target (defaults to window).
 */
export function dispatchTap(
  input: MouseEvent | TouchEvent | PointerEvent | Partial<TapEventDetail>,
  target?: EventTarget | null,
): void {
  if (typeof window === 'undefined') return;

  const eventTarget = target || window;
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;

  let detail: TapEventDetail;

  if (typeof (input as Event).type === 'string' && (input as Event).target !== undefined) {
    const rawEvent = input as MouseEvent | TouchEvent | PointerEvent;
    let clientX = 0;
    let clientY = 0;
    let pageX = 0;
    let pageY = 0;
    let screenX = 0;
    let screenY = 0;
    let pointerType: 'mouse' | 'touch' | 'pen' | 'unknown' = 'unknown';

    if ('clientX' in rawEvent && typeof rawEvent.clientX === 'number') {
      clientX = rawEvent.clientX;
      clientY = rawEvent.clientY;
      pageX = rawEvent.pageX ?? rawEvent.clientX;
      pageY = rawEvent.pageY ?? rawEvent.clientY;
      screenX = rawEvent.screenX ?? 0;
      screenY = rawEvent.screenY ?? 0;
      if ('pointerType' in rawEvent && typeof rawEvent.pointerType === 'string') {
        pointerType = (rawEvent.pointerType as 'mouse' | 'touch' | 'pen') || 'mouse';
      } else {
        pointerType = 'mouse';
      }
    } else if ('touches' in rawEvent && rawEvent.touches.length > 0) {
      const touch = rawEvent.touches[0];
      clientX = touch.clientX;
      clientY = touch.clientY;
      pageX = touch.pageX;
      pageY = touch.pageY;
      screenX = touch.screenX;
      screenY = touch.screenY;
      pointerType = 'touch';
    } else if ('changedTouches' in rawEvent && rawEvent.changedTouches.length > 0) {
      const touch = rawEvent.changedTouches[0];
      clientX = touch.clientX;
      clientY = touch.clientY;
      pageX = touch.pageX;
      pageY = touch.pageY;
      screenX = touch.screenX;
      screenY = touch.screenY;
      pointerType = 'touch';
    }

    const targetEl = rawEvent.target as HTMLElement | null;
    const isInput = isInputElement(rawEvent.target);

    detail = {
      x: clientX,
      y: clientY,
      clientX,
      clientY,
      pageX,
      pageY,
      screenX,
      screenY,
      viewportWidth,
      viewportHeight,
      normalizedX: normaliseRatio(clientX, viewportWidth),
      normalizedY: normaliseRatio(clientY, viewportHeight),
      pointerType,
      isInput,
      targetTagName: targetEl?.tagName?.toLowerCase(),
      timestamp: rawEvent.timeStamp || Date.now(),
    };
  } else {
    const partial = input as Partial<TapEventDetail>;
    const clientX = partial.clientX ?? partial.x ?? 0;
    const clientY = partial.clientY ?? partial.y ?? 0;

    detail = {
      x: clientX,
      y: clientY,
      clientX,
      clientY,
      pageX: partial.pageX ?? clientX,
      pageY: partial.pageY ?? clientY,
      screenX: partial.screenX ?? 0,
      screenY: partial.screenY ?? 0,
      viewportWidth,
      viewportHeight,
      normalizedX: partial.normalizedX ?? normaliseRatio(clientX, viewportWidth),
      normalizedY: partial.normalizedY ?? normaliseRatio(clientY, viewportHeight),
      pointerType: partial.pointerType || 'unknown',
      isInput: Boolean(partial.isInput),
      targetTagName: partial.targetTagName,
      timestamp: partial.timestamp || Date.now(),
    };
  }

  const customEvent = new CustomEvent<TapEventDetail>(FLASH_TAP_EVENT, {
    detail,
    bubbles: true,
    cancelable: true,
  });

  eventTarget.dispatchEvent(customEvent);
}

// Global reference counters for native listener lifecycle management
let globalKeyStrokeCount = 0;
let globalTapCount = 0;
let removeGlobalKeyStrokeListener: (() => void) | null = null;
let removeGlobalTapListener: (() => void) | null = null;

/**
 * Attach native DOM keystroke listener to window and dispatch flash:keystroke custom events.
 */
export function attachKeyStrokeListener(options?: KeyStrokeListenerOptions): () => void {
  if (typeof window === 'undefined') return () => {};

  const target = options?.target || window;
  const listenKeydown = options?.type !== 'keyup';
  const listenKeyup = options?.type === 'keyup' || options?.type === 'both';
  const ignoreInputs = options?.ignoreInputs ?? true;
  const capture = options?.capture ?? true;

  const handleKeyboard = (event: Event) => {
    const kbEvent = event as KeyboardEvent;
    if (ignoreInputs && isInputElement(kbEvent.target)) {
      return;
    }

    if (options?.keys && options.keys.length > 0) {
      const match = options.keys.some(
        (k) => k.toLowerCase() === kbEvent.key.toLowerCase(),
      );
      if (!match) return;
    }

    if (options?.preventDefault) {
      kbEvent.preventDefault();
    }
    if (options?.stopPropagation) {
      kbEvent.stopPropagation();
    }

    dispatchKeyStroke(kbEvent, target);
  };

  if (listenKeydown) {
    target.addEventListener('keydown', handleKeyboard, { capture });
  }
  if (listenKeyup) {
    target.addEventListener('keyup', handleKeyboard, { capture });
  }

  return () => {
    if (listenKeydown) {
      target.removeEventListener('keydown', handleKeyboard, { capture });
    }
    if (listenKeyup) {
      target.removeEventListener('keyup', handleKeyboard, { capture });
    }
  };
}

/**
 * Attach native DOM pointer / click listener to window and dispatch flash:tap custom events.
 */
export function attachTapListener(options?: TapListenerOptions): () => void {
  if (typeof window === 'undefined') return () => {};

  const target = options?.target || window;
  const ignoreInputs = options?.ignoreInputs ?? true;
  const capture = options?.capture ?? true;

  let lastTimestamp = 0;

  const handlePointer = (event: Event) => {
    const rawEvent = event as PointerEvent | MouseEvent | TouchEvent;
    if (ignoreInputs && isInputElement(rawEvent.target)) {
      return;
    }

    // Debounce duplicate events triggered by pointerdown followed by click within 100ms
    const now = Date.now();
    if (now - lastTimestamp < 100) {
      return;
    }
    lastTimestamp = now;

    dispatchTap(rawEvent, target);
  };

  const cleanups: Array<() => void> = [];

  const add = (eventName: string) => {
    target.addEventListener(eventName, handlePointer, { capture, passive: true });
    cleanups.push(() => {
      target.removeEventListener(eventName, handlePointer, { capture });
    });
  };

  if (typeof window.PointerEvent !== 'undefined') {
    add('pointerdown');
  }
  add('click');
  add('touchstart');

  return () => {
    cleanups.forEach((cleanup) => cleanup());
  };
}

/**
 * Retain global native keystroke listener via reference counting.
 */
function retainGlobalKeyStroke(): () => void {
  if (typeof window === 'undefined') return () => {};
  if (globalKeyStrokeCount === 0) {
    removeGlobalKeyStrokeListener = attachKeyStrokeListener({ ignoreInputs: false, capture: true });
  }
  globalKeyStrokeCount += 1;

  return () => {
    globalKeyStrokeCount -= 1;
    if (globalKeyStrokeCount <= 0) {
      globalKeyStrokeCount = 0;
      removeGlobalKeyStrokeListener?.();
      removeGlobalKeyStrokeListener = null;
    }
  };
}

/**
 * Retain global native tap listener via reference counting.
 */
function retainGlobalTap(): () => void {
  if (typeof window === 'undefined') return () => {};
  if (globalTapCount === 0) {
    removeGlobalTapListener = attachTapListener({ ignoreInputs: false, capture: true });
  }
  globalTapCount += 1;

  return () => {
    globalTapCount -= 1;
    if (globalTapCount <= 0) {
      globalTapCount = 0;
      removeGlobalTapListener?.();
      removeGlobalTapListener = null;
    }
  };
}

/**
 * Attach both keystroke and tap listeners to window.
 */
export function attachFlashInteractions(options?: {
  keyStroke?: KeyStrokeListenerOptions;
  tap?: TapListenerOptions;
}): () => void {
  const detachKey = attachKeyStrokeListener(options?.keyStroke);
  const detachTap = attachTapListener(options?.tap);

  return () => {
    detachKey();
    detachTap();
  };
}

/**
 * React hook to listen for flash:keystroke custom events.
 */
export function useKeyStroke(
  callback: (detail: KeyStrokeEventDetail, event: CustomEvent<KeyStrokeEventDetail>) => void,
  options?: KeyStrokeListenerOptions & { enabled?: boolean },
  deps?: React.DependencyList,
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const enabled = options?.enabled ?? true;
  const keys = options?.keys;
  const ignoreInputs = options?.ignoreInputs ?? true;
  const target = options?.target;
  const keysKey = keys ? keys.join(',') : '';

  const handleCustomEvent = useCallback(
    (e: Event) => {
      const customEvent = e as CustomEvent<KeyStrokeEventDetail>;
      const detail = customEvent.detail;
      if (!detail) return;

      if (ignoreInputs && detail.isInput) {
        return;
      }

      if (keys && keys.length > 0) {
        const matchesKey = keys.some(
          (k) => k.toLowerCase() === detail.key.toLowerCase(),
        );
        if (!matchesKey) return;
      }

      callbackRef.current(detail, customEvent);
    },
    [ignoreInputs, keysKey, ...(deps || [])],
  );

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const releaseGlobal = retainGlobalKeyStroke();
    const eventTarget = target || window;

    eventTarget.addEventListener(FLASH_KEYSTROKE_EVENT, handleCustomEvent);

    return () => {
      eventTarget.removeEventListener(FLASH_KEYSTROKE_EVENT, handleCustomEvent);
      releaseGlobal();
    };
  }, [enabled, handleCustomEvent, target]);
}

/**
 * React hook to listen for flash:tap custom events (viewport taps and clicks).
 */
export function useTap(
  callback: (detail: TapEventDetail, event: CustomEvent<TapEventDetail>) => void,
  options?: TapListenerOptions & { enabled?: boolean },
  deps?: React.DependencyList,
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const enabled = options?.enabled ?? true;
  const ignoreInputs = options?.ignoreInputs ?? true;
  const target = options?.target;

  const handleCustomEvent = useCallback(
    (e: Event) => {
      const customEvent = e as CustomEvent<TapEventDetail>;
      const detail = customEvent.detail;
      if (!detail) return;

      if (ignoreInputs && detail.isInput) {
        return;
      }

      callbackRef.current(detail, customEvent);
    },
    [ignoreInputs, ...(deps || [])],
  );

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const releaseGlobal = retainGlobalTap();
    const eventTarget = target || window;

    eventTarget.addEventListener(FLASH_TAP_EVENT, handleCustomEvent);

    return () => {
      eventTarget.removeEventListener(FLASH_TAP_EVENT, handleCustomEvent);
      releaseGlobal();
    };
  }, [enabled, handleCustomEvent, target]);
}

/**
 * Declarative component for registering Flash interaction listeners across the viewport.
 */
export function FlashInteraction({
  enableKeyStroke = true,
  enableTap = true,
  ignoreInputs = true,
  onKeyStroke,
  onTap,
  children,
}: FlashInteractionProps) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const cleanups: Array<() => void> = [];

    if (enableKeyStroke) {
      cleanups.push(attachKeyStrokeListener({ ignoreInputs }));
    }
    if (enableTap) {
      cleanups.push(attachTapListener({ ignoreInputs }));
    }

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [enableKeyStroke, enableTap, ignoreInputs]);

  useKeyStroke(
    (detail, event) => {
      if (onKeyStroke) {
        onKeyStroke(detail, event);
      }
    },
    { enabled: Boolean(onKeyStroke), ignoreInputs },
  );

  useTap(
    (detail, event) => {
      if (onTap) {
        onTap(detail, event);
      }
    },
    { enabled: Boolean(onTap), ignoreInputs },
  );

  return <>{children}</>;
}
