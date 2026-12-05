export {
  FLASH_KEYSTROKE_EVENT,
  FLASH_TAP_EVENT,
  isInputElement,
  dispatchKeyStroke,
  dispatchTap,
  attachKeyStrokeListener,
  attachTapListener,
  attachFlashInteractions,
  useKeyStroke,
  useTap,
  FlashInteraction,
} from './Interaction';

export type {
  KeyStrokeEventDetail,
  TapEventDetail,
  KeyStrokeListenerOptions,
  TapListenerOptions,
  FlashInteractionProps,
} from './types';
