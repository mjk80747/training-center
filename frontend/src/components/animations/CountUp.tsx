import { useRef, type HTMLAttributes } from 'react';
import { useGSAP } from '@gsap/react';
import { countUp, formatCountUpValue, useReducedMotion } from '../../lib/animations';
import { useDeviceCapability } from '../../lib/useDeviceCapability';

export interface CountUpProps extends HTMLAttributes<HTMLSpanElement> {
  from?: number;
  to: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  start?: string;
}

export function CountUp({
  from = 0,
  to,
  duration = 1.2,
  decimals = 0,
  prefix = '',
  suffix = '',
  start = 'top 85%',
  ...props
}: CountUpProps) {
  const elementRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const { isMobile, isLowPower } = useDeviceCapability();

  useGSAP(() => {
    const element = elementRef.current;
    if (element) {
      countUp(element, {
        from,
        to,
        duration: isMobile || isLowPower ? Math.min(duration, 0.5) : duration,
        decimals,
        prefix,
        suffix,
        start,
      });
    }
  }, {
    scope: elementRef,
    dependencies: [reducedMotion, isMobile, isLowPower, from, to, duration, decimals, prefix, suffix, start],
    revertOnUpdate: true,
  });

  return (
    <span {...props} ref={elementRef}>
      {formatCountUpValue(from, decimals, prefix, suffix)}
    </span>
  );
}
