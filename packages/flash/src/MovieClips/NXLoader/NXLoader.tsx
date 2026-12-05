"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Box, type BoxProps } from '@mui/material';
import { nxLoaderActionScript } from './NXLoaderAS';
import { useKeyStroke } from '../../Interaction';

export interface NXLoaderProps extends BoxProps {
  /** Text/Branding content to display (default: "NX°") */
  text?: string;
  /** Primary text base color */
  textColor?: string;
  /** Light/shine beam color sweep overlay */
  shineColor?: string;
  /** Font size for the text element */
  fontSize?: number | string;
  /** Whether the loader is open/visible. Defaults to `true` (temporarily always open for development) */
  open?: boolean;
  /** Callback fired when the escape key is pressed or close requested */
  onClose?: () => void;
  /** Loop the shine animation */
  loop?: boolean;
  /** Speed modifier for the animation */
  speed?: number;
}

export const NXLoader: React.FC<NXLoaderProps> = ({
  text = 'NX°',
  textColor = 'rgba(255, 255, 255, 0.45)',
  shineColor = 'rgba(255, 255, 255, 0.95)',
  fontSize = '2.5rem',
  open: openProp = true,
  onClose,
  loop = true,
  speed = 1,
  sx,
  ...props
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState<boolean>(openProp);

  // Sync prop changes if updated externally
  useEffect(() => {
    setIsOpen(openProp);
  }, [openProp]);

  // Handle Escape key event via Flash keystroke interaction system
  useKeyStroke(
    () => {
      setIsOpen(false);
      if (onClose) {
        onClose();
      }
    },
    { keys: ['Escape'], enabled: isOpen },
    [onClose, isOpen],
  );

  // Run ActionScript GSAP timeline animation
  useEffect(() => {
    if (!isOpen || !containerRef.current) return;

    const timeline = nxLoaderActionScript({
      target: containerRef.current,
      loop,
      speed,
    });

    return () => {
      timeline.kill();
    };
  }, [isOpen, loop, speed]);

  if (!isOpen) return null;

  return (
    <Box
      ref={containerRef}
      data-nx-loader="true"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        userSelect: 'none',
        ...sx,
      }}
      {...props}
    >
      <Box
        component="span"
        data-nx-loader-text="true"
        sx={{
          position: 'relative',
          display: 'inline-block',
          fontSize,
          fontWeight: 700,
          fontFamily: 'inherit',
          letterSpacing: '0.08em',
          color: textColor,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          // Mask/Background text sheen setup using background gradient linear mask
          backgroundImage: `linear-gradient(
            110deg,
            ${textColor} 0%,
            ${textColor} 40%,
            ${shineColor} 50%,
            ${textColor} 60%,
            ${textColor} 100%
          )`,
          backgroundSize: '200% 100%',
          overflow: 'hidden',
        }}
      >
        {text}
        {/* Animated shine beam element that moves across the text layer */}
        <Box
          data-nx-loader-shine="true"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            background: `linear-gradient(
              90deg,
              transparent 0%,
              rgba(255, 255, 255, 0.05) 25%,
              ${shineColor} 50%,
              rgba(255, 255, 255, 0.05) 75%,
              transparent 100%
            )`,
            mixBlendMode: 'overlay',
            transform: 'translateX(-100%)',
          }}
        />
      </Box>
    </Box>
  );
};

export default NXLoader;
