import { useState } from 'react';
import { Wrench } from 'lucide-react';

interface ServiceImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ServiceImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: ServiceImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1D3A] via-[#132C54] to-[#0B1D3A] text-white p-6 text-center"
      >
        <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center mb-3">
          <Wrench className="w-6 h-6 text-[#EA580C]" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold tracking-tight text-white">
          {fallbackTitle || 'MR ENGINEER'}
        </p>
        <p className="text-xs text-slate-300 mt-1">Tiruppur Service Specialist</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
