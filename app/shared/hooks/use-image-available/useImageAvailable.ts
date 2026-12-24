import { useEffect, useState } from 'react';

export const useImageAvailable = (src: string) => {
  const [isAvailable, setIsAvailable] = useState(true);

  useEffect(() => {
    setIsAvailable(true);
    if (!src) return;

    let cancelled = false;
    const image = new Image();
    image.onerror = () => {
      if (!cancelled) setIsAvailable(false);
    };
    image.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  return isAvailable;
};
