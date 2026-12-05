"use client";

import React, { useEffect, useState } from "react";

export interface AdvertOverlayProps {
  /**
   * When true, the underlying layer (e.g. 3D viewer, player, or canvas) has fully loaded,
   * triggering this advert overlay to fade out.
   */
  isReady: boolean;
  /**
   * Fade-out duration in milliseconds. Defaults to 1000.
   */
  fadeDuration?: number;
  /**
   * Content to render inside the overlay card or container.
   */
  children?: React.ReactNode;
  /**
   * Optional CSS classes for the outer overlay container.
   */
  className?: string;
  /**
   * Optional CSS classes for the inner card wrapper.
   */
  cardClassName?: string;
  /**
   * Whether to wrap children in the default translucent frosted advert card.
   * Defaults to true.
   */
  renderCard?: boolean;
  /**
   * Whether to show ambient glowing radial background accents.
   * Defaults to true.
   */
  showGlow?: boolean;
  /**
   * Optional inline styles for the outer overlay container.
   */
  style?: React.CSSProperties;
  /**
   * Data test ID for testing (defaults to 'advert-overlay').
   */
  testId?: string;
  /**
   * Optional callback fired once the fade-out duration completes.
   */
  onFadeComplete?: () => void;
}

export function AdvertOverlay({
  isReady,
  fadeDuration = 1000,
  children,
  className = "",
  cardClassName = "",
  renderCard = true,
  showGlow = true,
  style,
  testId = "advert-overlay",
  onFadeComplete,
}: AdvertOverlayProps) {
  const [hasFinishedFade, setHasFinishedFade] = useState(false);

  useEffect(() => {
    if (isReady) {
      const timer = setTimeout(() => {
        setHasFinishedFade(true);
        onFadeComplete?.();
      }, fadeDuration + 100);
      return () => clearTimeout(timer);
    } else {
      setHasFinishedFade(false);
    }
  }, [isReady, fadeDuration, onFadeComplete]);

  if (hasFinishedFade) {
    return null;
  }

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    zIndex: 20,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    userSelect: "none",
    overflow: "hidden",
    backgroundColor: "#020617",
    transition: `opacity ${fadeDuration}ms ease-out, transform ${fadeDuration}ms ease-out`,
    opacity: isReady ? 0 : 1,
    pointerEvents: isReady ? "none" : "auto",
    transform: isReady ? "scale(0.98)" : "scale(1)",
    ...style,
  };

  return (
    <div
      data-testid={testId}
      aria-hidden={isReady}
      style={baseStyle}
      className={`absolute inset-0 z-20 flex flex-col items-center justify-center p-4 sm:p-6 text-center select-none overflow-hidden bg-slate-950 transition-all ease-out ${
        isReady
          ? "opacity-0 pointer-events-none scale-[0.98]"
          : "opacity-100 pointer-events-auto scale-100"
      } ${className}`}
    >
      {/* Background ambient glowing radial effects */}
      {showGlow && (
        <>
          <div
            className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.18)_0%,rgba(15,23,42,0.6)_50%,rgba(2,6,23,1)_100%)]"
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background:
                "radial-gradient(circle at center, rgba(16, 185, 129, 0.18) 0%, rgba(15, 23, 42, 0.6) 50%, rgba(2, 6, 23, 1) 100%)",
            }}
          />
          <div
            className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"
            style={{
              position: "absolute",
              top: -96,
              left: -96,
              width: 288,
              height: 288,
              borderRadius: "9999px",
              backgroundColor: "rgba(16, 185, 129, 0.1)",
              filter: "blur(48px)",
              pointerEvents: "none",
            }}
          />
          <div
            className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-teal-500/10 blur-3xl pointer-events-none"
            style={{
              position: "absolute",
              bottom: -96,
              right: -96,
              width: 288,
              height: 288,
              borderRadius: "9999px",
              backgroundColor: "rgba(20, 184, 166, 0.1)",
              filter: "blur(48px)",
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {renderCard ? (
        <div
          className={`relative z-10 max-w-sm sm:max-w-md w-full mx-auto flex flex-col items-center gap-4 px-5 py-6 sm:px-7 sm:py-8 rounded-3xl bg-slate-900/85 border border-slate-800/90 shadow-2xl backdrop-blur-xl ${cardClassName}`}
        >
          {children}
        </div>
      ) : (
        <div className={`relative z-10 w-full ${cardClassName}`}>{children}</div>
      )}
    </div>
  );
}

export default AdvertOverlay;
