"use client";

import React, { Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useSlice } from "@goldlabelapps/uberedux";

export interface GoldlabelFaviconProps {
  size?: number;
  className?: string;
  isDark?: boolean;
}

export function GoldlabelFavicon({
  size = 76,
  className,
  isDark = false,
}: GoldlabelFaviconProps) {
  const foundationFill = isDark ? "#F8FAFC" : "#0F172A";
  const coreFill = "#15868F";

  return (
    <div
      data-testid="goldlabel-favicon"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <style>{`
        @keyframes goldlabelRingSpin {
          0% {
            transform: rotate(0deg);
          }
          32% {
            transform: rotate(360deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .goldlabel-outer-ring {
            animation: none !important;
          }
        }
      `}</style>
      <svg
        width={size}
        height={size}
        viewBox="0 0 512 512"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Goldlabel"
        style={{
          display: "block",
          overflow: "visible",
        }}
      >
        <g id="goldlabel-precision-core">
          <path
            className="goldlabel-outer-ring"
            d="M256 72 C 154 72 72 154 72 256 C 72 358 154 440 256 440 C 348 440 425 379 440 297 L 358 297 C 343 343 307 368 256 368 C 194 368 144 318 144 256 C 144 194 194 144 256 144 C 307 144 343 169 358 215 L 440 215 C 425 133 348 72 256 72 Z"
            fill={foundationFill}
            style={{
              transformOrigin: "center",
              transformBox: "fill-box",
              animation: "goldlabelRingSpin 3s cubic-bezier(0.4, 0, 0.2, 1) infinite",
            }}
          />
          <polygon
            points="215,164 400,256 215,348 256,256"
            fill={coreFill}
          />
        </g>
      </svg>
    </div>
  );
}

export interface WaitingProps {
  /** Optional container class name override */
  className?: string;
  /** Safety timeout in ms before auto-dismissing (default 20000ms). Pass 0 to disable. */
  timeout?: number;
  /** Force explicit dark or light mode. Defaults to DOM/system theme detection. */
  isDark?: boolean;
  /** Custom loading content to render instead of the default Goldlabel favicon */
  children?: React.ReactNode | ((props: { isDark: boolean }) => React.ReactNode);
}

function getDocIsDark(): boolean {
  if (typeof document === "undefined") return false;
  const root = document.documentElement;
  if (root.classList.contains("dark")) return true;
  if (root.classList.contains("light")) return false;
  if (root.getAttribute("data-theme") === "dark") return true;
  if (root.getAttribute("data-theme") === "light") return false;
  if (root.style.colorScheme === "dark") return true;
  if (root.style.colorScheme === "light") return false;
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)
  );
}

export function WaitingContent({
  className,
  timeout = 20000,
  isDark: explicitDark,
  children,
}: WaitingProps) {
  const [timedOut, setTimedOut] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    if (explicitDark !== undefined) return explicitDark;
    return getDocIsDark();
  });

  let isWaiting = false;
  try {
    const slice = useSlice();
    isWaiting = Boolean(slice?.waiting || slice?.loadingOverlay || slice?.navigation?.isNavigating);
  } catch {
    isWaiting = false;
  }

  useEffect(() => {
    if (explicitDark !== undefined) {
      setIsDark(explicitDark);
      return;
    }

    const updateTheme = () => {
      setIsDark(getDocIsDark());
    };
    updateTheme();

    let observer: MutationObserver | undefined;
    if (typeof document !== "undefined") {
      observer = new MutationObserver(updateTheme);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });
    }

    let mediaQuery: MediaQueryList | undefined;
    if (typeof window !== "undefined" && window.matchMedia) {
      mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      mediaQuery.addEventListener("change", updateTheme);
    }

    return () => {
      if (observer) observer.disconnect();
      if (mediaQuery) mediaQuery.removeEventListener("change", updateTheme);
    };
  }, [explicitDark]);

  useEffect(() => {
    if (!isWaiting) {
      setTimedOut(false);
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    if (timeout > 0) {
      timer = setTimeout(() => {
        setTimedOut(true);
      }, timeout);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isWaiting, timeout]);

  if (!isWaiting || timedOut) return null;

  const renderedContent =
    typeof children === "function"
      ? (children as (props: { isDark: boolean }) => React.ReactNode)({ isDark })
      : children || <GoldlabelFavicon size={76} isDark={isDark} />;

  const content = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Loading page"
      data-testid="waiting-overlay"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
      }}
      onTouchStart={(e) => {
        e.stopPropagation();
      }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 2147483647,
        backgroundColor: isDark ? "rgba(15, 23, 42, 0.85)" : "rgba(255, 255, 255, 0.80)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "all",
        userSelect: "none",
        touchAction: "none",
        cursor: "wait",
      }}
      className={
        className ||
        (isDark
          ? "fixed inset-0 z-[2147483647] flex items-center justify-center bg-slate-950/85 backdrop-blur-md pointer-events-auto select-none"
          : "fixed inset-0 z-[2147483647] flex items-center justify-center bg-white/80 backdrop-blur-md pointer-events-auto select-none")
      }
    >
      {renderedContent}
    </div>
  );

  if (typeof document !== "undefined") {
    return createPortal(content, document.body);
  }

  return content;
}

export function Waiting(props: WaitingProps) {
  return (
    <Suspense fallback={null}>
      <WaitingContent {...props} />
    </Suspense>
  );
}

export default Waiting;
