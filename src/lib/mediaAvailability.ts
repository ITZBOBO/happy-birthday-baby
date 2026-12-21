'use client';

import { useEffect, useState } from 'react';

const availabilityCache = new Map<string, boolean>();

/**
 * Checks if a local media file exists in `/public/media/...` using a lightweight
 * HEAD request so missing real assets transition cleanly to intentional
 * celestial placeholders without broken icons or unhandled errors.
 */
export async function checkMediaAvailability(src?: string): Promise<boolean> {
  if (!src) return false;
  if (availabilityCache.has(src)) {
    return availabilityCache.get(src) as boolean;
  }

  try {
    const response = await fetch(src, { method: 'HEAD', cache: 'no-store' });
    const contentType = response.headers.get('content-type') ?? '';
    const isHtmlFallback = contentType.includes('text/html');
    const available = response.ok && !isHtmlFallback;
    availabilityCache.set(src, available);
    return available;
  } catch {
    availabilityCache.set(src, false);
    return false;
  }
}

export function useMediaAvailability(src?: string): {
  isAvailable: boolean;
  isChecking: boolean;
} {
  const [result, setResult] = useState<{ src: string; isAvailable: boolean } | null>(() => {
    if (!src || !availabilityCache.has(src)) return null;
    return { src, isAvailable: availabilityCache.get(src) as boolean };
  });

  useEffect(() => {
    if (!src) return;
    if (availabilityCache.has(src)) return;

    let cancelled = false;
    checkMediaAvailability(src).then((available) => {
      if (!cancelled) {
        setResult({ src, isAvailable: available });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!src) {
    return { isAvailable: false, isChecking: false };
  }

  if (availabilityCache.has(src)) {
    return { isAvailable: availabilityCache.get(src) as boolean, isChecking: false };
  }

  if (result && result.src === src) {
    return { isAvailable: result.isAvailable, isChecking: false };
  }

  return { isAvailable: false, isChecking: true };
}
