import * as React from 'react';
import { cn } from '../../lib/utils';
import { isSafeUrl } from '../../lib/security';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  fallback?: string;
  size?: 'sm' | 'default' | 'lg' | 'xl';
}

export const Avatar: React.FC<AvatarProps> = React.memo(({
  src,
  alt = '',
  fallback = 'U',
  size = 'default',
  className,
  ...props
}) => {
  const [imageError, setImageError] = React.useState(false);

  React.useEffect(() => {
    setImageError(false);
  }, [src]);

  const sizeClasses = {
    sm: 'w-7 h-7 text-[10px]',
    default: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
    xl: 'w-14 h-14 text-base'
  };

  const validSrc = src && isSafeUrl(src) ? src : '';

  return (
    <div
      className={cn(
        'relative flex shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-200/80 border border-zinc-200/60 font-medium text-zinc-700 select-none items-center justify-center',
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {validSrc && !imageError ? (
        <img
          src={validSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="aspect-square h-full w-full object-cover"
        />
      ) : (
        <span className="font-semibold uppercase tracking-wider">{fallback}</span>
      )}
    </div>
  );
});
Avatar.displayName = 'Avatar';
