import { useRef, type HTMLAttributes } from 'react';
import { useGSAP } from '@gsap/react';
import { staggerReveal, useReducedMotion } from '../../lib/animations';
import { useDeviceCapability } from '../../lib/useDeviceCapability';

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
  const { isMobile, isLowPower } = useDeviceCapability();

  useGSAP(() => {
    const container = elementRef.current;
    if (!container) return;

    staggerReveal(Array.from(container.children), container, {
      duration: isMobile ? Math.min(duration, 0.28) : isLowPower ? Math.min(duration, 0.2) : duration,
      delay,
      distance: isMobile || isLowPower ? Math.min(distance, 12) : distance,
      stagger: isMobile || isLowPower ? 0.02 : stagger,
      start,
    });
  }, {
    scope: elementRef,
    dependencies: [children, reducedMotion, isMobile, isLowPower, duration, delay, distance, stagger, start],
    revertOnUpdate: true,
  });

  return (
    <div {...props} ref={elementRef}>
      {children}
    </div>
  );
}
