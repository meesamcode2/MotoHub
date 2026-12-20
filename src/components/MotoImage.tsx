import { useState } from 'react';
import { Bike } from 'lucide-react';

interface MotoImageProps {
  src: string;
  alt: string;
  className?: string;
  label?: string;
  loading?: 'eager' | 'lazy';
}

export function MotoImage({
  src,
  alt,
  className = '',
  label,
  loading = 'lazy',
}: MotoImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#181B20] via-[#111317] to-[#0B0C0E] text-zinc-500 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Bike className="w-10 h-10 mb-3 text-zinc-600" strokeWidth={1.5} />
        {label ? (
          <span className="font-display text-lg tracking-wide text-zinc-400 px-4 text-center">
            {label}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
