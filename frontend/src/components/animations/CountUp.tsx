import { useRef, type HTMLAttributes } from 'react';
import { useGSAP } from '@gsap/react';
import { countUp, formatCountUpValue, useReducedMotion } from '../../lib/animations';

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

  useGSAP(() => {
    const element = elementRef.current;
    if (element) {
      countUp(element, { from, to, duration, decimals, prefix, suffix, start });
    }
  }, {
    scope: elementRef,
    dependencies: [reducedMotion, from, to, duration, decimals, prefix, suffix, start],
    revertOnUpdate: true,
  });

  return (
    <span {...props} ref={elementRef}>
      {formatCountUpValue(from, decimals, prefix, suffix)}
    </span>
  );
}
