"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSlice } from "@goldlabelapps/uberedux";
import { twist } from "@goldlabelapps/flash";

export interface NxPreloaderProps {
  /** Width of the NX° mark in px (default: 120) */
  size?: number;
  className?: string;
  isDark?: boolean;
}

export function NxPreloader({
  size = 120,
  className,
  isDark = false,
}: NxPreloaderProps) {
  const markRef = useRef<HTMLDivElement>(null);
  // Match theme primary green tokens (#22C55E dark / #15803D light)
  const markFill = isDark ? "#22C55E" : "#15803D";
  const height = Math.round((size * 116) / 297);

  useEffect(() => {
    const el = markRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    if (prefersReducedMotion) return;

    const timeline = twist(el, {
      loop: true,
      duration: 0.45,
      waitDuration: 1.4,
      scaleMax: 1.06,
      rotation: 2.5,
      y: -2,
    });

    return () => {
      timeline?.kill();
    };
  }, []);

  return (
    <div
      ref={markRef}
      data-testid="nx-preloader"
      data-flash-effect="twist"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width={size}
        height={height}
        viewBox="0 0 297 116"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="NX°"
        role="img"
        style={{
          display: "block",
          overflow: "visible",
        }}
      >
        <g id="nx-preloader-mark" transform="translate(-108, -198)" fill={markFill}>
          <polygon points="108.4707 200.152421 141.093941 200.152421 183.666114 262.662475 183.666114 200.152421 216.59785 200.152421 216.59785 313.1484 183.666114 313.1484 141.325312 251.100813 141.325312 313.1484 108.4707 313.1484" />
          <polygon points="232.02255 200.152421 270.507177 200.152421 290.559288 234.914486 309.99441 200.152421 348.09342 200.152421 312.925103 254.877623 351.409731 313.1484 312.153868 313.1484 289.865176 276.844781 267.499361 313.1484 228.474869 313.1484 267.499361 254.261001" />
          <path
            d="M404.4707,220.192636 C404.4707,226.256085 402.311242,231.445987 397.992326,235.762341 C393.67341,240.078695 388.454719,242.236872 382.336255,242.236872 C376.269206,242.236872 371.076224,240.078695 366.757308,235.762341 C362.438392,231.445987 360.278933,226.256085 360.278933,220.192636 C360.278933,214.077801 362.438392,208.875053 366.757308,204.584392 C371.076224,200.293731 376.269206,198.1484 382.336255,198.1484 C388.454719,198.1484 393.67341,200.293731 397.992326,204.584392 C402.311242,208.875053 404.4707,214.077801 404.4707,220.192636 Z M390.125729,220.115558 C390.125729,217.957381 389.367348,216.107515 387.850585,214.56596 C386.333823,213.024405 384.495713,212.253628 382.336255,212.253628 C380.176797,212.253628 378.325833,213.024405 376.783363,214.56596 C375.240893,216.107515 374.469658,217.957381 374.469658,220.115558 C374.469658,222.273735 375.240893,224.110755 376.783363,225.626617 C378.325833,227.14248 380.176797,227.900411 382.336255,227.900411 C384.495713,227.900411 386.333823,227.14248 387.850585,225.626617 C389.367348,224.110755 390.125729,222.273735 390.125729,220.115558 Z"
            fillRule="nonzero"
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
  /** Custom loading content to render instead of the default NX° preloader */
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
      : children || <NxPreloader size={120} isDark={isDark} />;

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
