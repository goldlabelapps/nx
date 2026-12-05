import confetti, { Options as ConfettiOptions } from "canvas-confetti";

export interface ConfettiSparklesOptions extends ConfettiOptions {
  particleCount?: number;
  spread?: number;
  origin?: { x?: number; y?: number };
  colors?: string[];
}

/**
 * Triggers a confetti / sparkles burst animation.
 * Easy to implement from @goldlabelapps/flash!
 *
 * @example
 * ```ts
 * import { fireConfetti } from "@goldlabelapps/flash";
 * fireConfetti();
 * ```
 */
export function fireConfetti(options?: ConfettiSparklesOptions): void {
  const defaultOptions: ConfettiSparklesOptions = {
    particleCount: 80,
    spread: 70,
    origin: { y: 0.85 },
    colors: ["#012867", "#64748B", "#38BDF8", "#01358d", "#0F172A"],
  };

  confetti({
    ...defaultOptions,
    ...options,
  });
}

export type { ConfettiOptions };
