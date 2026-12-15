import Image from 'next/image';

type LogoVariant = 'mark' | 'wordmark';

export type LogoProps = {
  variant?: LogoVariant;
  tone?: 'default' | 'inverse';
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
};

export default function Logo({
  variant = 'mark',
  tone = 'default',
  alt = 'Forma Class',
  width,
  height,
  className,
  priority = false,
}: LogoProps) {
  const suffix = tone === 'inverse' ? '-inverse' : '';
  const src = `/forma/${variant}${suffix}.svg`;
  const defaultWidth = variant === 'mark' ? 32 : 140;
  return (
    <Image
      src={src}
      alt={alt}
      width={width ?? defaultWidth}
      height={height ?? 32}
      className={className}
      priority={priority}
      unoptimized
    />
  );
}
