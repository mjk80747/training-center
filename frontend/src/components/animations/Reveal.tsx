import { useRef, type HTMLAttributes } from 'react';
import { useGSAP } from '@gsap/react';
import { fadeUp, useReducedMotion } from '../../lib/animations';
import { useDeviceCapability } from '../../lib/useDeviceCapability';

export interface RevealProps extends HTMLAttributes<HTMLDivElement> {
  duration?: number;
  delay?: number;
  distance?: number;
  start?: string;
}

export function Reveal({
  children,
  duration = 0.7,
  delay = 0,
  distance = 22,
  start = 'top 85%',
  ...props
}: RevealProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { isMobile, isLowPower } = useDeviceCapability();

  useGSAP(() => {
    if (elementRef.current) {
      fadeUp(elementRef.current, {
        duration: isMobile || isLowPower ? Math.min(duration, 0.28) : duration,
        delay,
        distance: isMobile || isLowPower ? Math.min(distance, 12) : distance,
        start,
      });
    }
  }, {
    scope: elementRef,
    dependencies: [reducedMotion, isMobile, isLowPower, duration, delay, distance, start],
    revertOnUpdate: true,
  });

  return (
    <div {...props} ref={elementRef}>
      {children}
    </div>
  );
}
