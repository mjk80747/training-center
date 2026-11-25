import { useRef, type HTMLAttributes } from 'react';
import { useGSAP } from '@gsap/react';
import { fadeUp, useReducedMotion } from '../../lib/animations';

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

  useGSAP(() => {
    if (elementRef.current) {
      fadeUp(elementRef.current, { duration, delay, distance, start });
    }
  }, {
    scope: elementRef,
    dependencies: [reducedMotion, duration, delay, distance, start],
    revertOnUpdate: true,
  });

  return (
    <div {...props} ref={elementRef}>
      {children}
    </div>
  );
}
