import { useRef, type HTMLAttributes } from 'react';
import { useGSAP } from '@gsap/react';
import { staggerReveal, useReducedMotion } from '../../lib/animations';

export interface StaggerGroupProps extends HTMLAttributes<HTMLDivElement> {
  duration?: number;
  delay?: number;
  distance?: number;
  stagger?: number;
  start?: string;
}

export function StaggerGroup({
  children,
  duration = 0.65,
  delay = 0,
  distance = 18,
  stagger = 0.12,
  start = 'top 85%',
  ...props
}: StaggerGroupProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(() => {
    const container = elementRef.current;
    if (!container) return;

    staggerReveal(Array.from(container.children), container, {
      duration,
      delay,
      distance,
      stagger,
      start,
    });
  }, {
    scope: elementRef,
    dependencies: [children, reducedMotion, duration, delay, distance, stagger, start],
    revertOnUpdate: true,
  });

  return (
    <div {...props} ref={elementRef}>
      {children}
    </div>
  );
}
