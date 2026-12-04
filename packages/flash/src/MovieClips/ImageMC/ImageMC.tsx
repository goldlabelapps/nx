import React, { forwardRef } from 'react';

export interface ImageMCProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Source URL of the image. */
  src?: string;
  /** Accessible alt description. */
  alt?: string;
  /** Width dimension in pixels or CSS string (default: 260). */
  width?: number | string;
  /** Height dimension in pixels or CSS string (default: 'auto'). */
  height?: number | string;
  /** Aspect ratio constraint (default: '1/1' for square flyer artwork). */
  aspectRatio?: string;
  /** Object fit style (default: 'cover'). */
  fit?: 'cover' | 'contain';
  /** Border radius in pixels or CSS string (default: 12). */
  borderRadius?: number | string;
  /** Optional drop shadow or border styling (default: true). */
  shadow?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * ImageMC - Standard visual MovieClip for rendering raster images, album artwork,
 * or promotional event flyers with responsive clipping, aspect ratios, and animations.
 */
export const ImageMC = forwardRef<HTMLDivElement, ImageMCProps>(
  function ImageMC(
    {
      src,
      alt = 'Event Image',
      width = 260,
      height = 'auto',
      aspectRatio = '1/1',
      fit = 'cover',
      borderRadius = 12,
      shadow = true,
      className,
      style,
      ...rest
    },
    ref,
  ) {
    if (!src) return null;

    const formattedWidth = typeof width === 'number' ? `${width}px` : width;
    const formattedHeight = typeof height === 'number' ? `${height}px` : height;
    const formattedRadius =
      typeof borderRadius === 'number' ? `${borderRadius}px` : borderRadius;

    return (
      <div
        ref={ref}
        data-testid="flash-image-mc"
        className={className}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          width: formattedWidth,
          maxWidth: '90%',
          height: formattedHeight,
          aspectRatio,
          borderRadius: formattedRadius,
          overflow: 'hidden',
          boxShadow: shadow
            ? '0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1)'
            : 'none',
          opacity: 0,
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f1f5f9',
          ...style,
        }}
        {...rest}
      >
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          style={{
            width: '100%',
            height: '100%',
            objectFit: fit,
            display: 'block',
          }}
        />
      </div>
    );
  },
);

ImageMC.displayName = 'ImageMC';
export default ImageMC;
