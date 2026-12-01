import { useEffect, useState } from 'react';
import { prefersReducedMotion } from './reducedMotion';

export interface DeviceCapability {
  isMobile: boolean;
  isLowPower: boolean;
  prefersReducedMotion: boolean;
}

function readDeviceCapability(): DeviceCapability {
  const isCoarsePointer = typeof window.matchMedia === 'function'
    && window.matchMedia('(pointer: coarse)').matches;
  const hardwareConcurrency = typeof navigator === 'undefined'
    ? undefined
    : navigator.hardwareConcurrency;

  return {
    isMobile: window.innerWidth < 768 || isCoarsePointer,
    isLowPower: typeof hardwareConcurrency === 'number' && hardwareConcurrency <= 4,
    prefersReducedMotion: prefersReducedMotion(),
  };
}

export function useDeviceCapability(): DeviceCapability {
  const [capability, setCapability] = useState(readDeviceCapability);

  useEffect(() => {
    const updateCapability = () => setCapability(readDeviceCapability());
    const coarsePointerQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)')
      : undefined;
    const reducedMotionQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : undefined;

    window.addEventListener('resize', updateCapability, { passive: true });
    coarsePointerQuery?.addEventListener('change', updateCapability);
    reducedMotionQuery?.addEventListener('change', updateCapability);

    return () => {
      window.removeEventListener('resize', updateCapability);
      coarsePointerQuery?.removeEventListener('change', updateCapability);
      reducedMotionQuery?.removeEventListener('change', updateCapability);
    };
  }, []);

  return capability;
}
