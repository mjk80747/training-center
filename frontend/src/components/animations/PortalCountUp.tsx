import { useRef, type HTMLAttributes } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { useReducedMotion } from '../../lib/reducedMotion';

export interface PortalCountUpProps extends HTMLAttributes<HTMLSpanElement> {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}

function formatValue(value: number, decimals: number, prefix: string, suffix: string): string {
  return `${prefix}${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}${suffix}`;
}

export function PortalCountUp({
  value,
  duration = 0.55,
  decimals = 0,
  prefix = '',
  suffix = '',
  ...props
}: PortalCountUpProps) {
  const elementRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef({ value: 0 });
  const reducedMotion = useReducedMotion();

  useGSAP(() => {
    const element = elementRef.current;
    if (!element) return;

    const counter = counterRef.current;
    const updateText = () => {
      element.textContent = formatValue(counter.value, decimals, prefix, suffix);
    };

    if (reducedMotion) {
      counter.value = value;
      updateText();
      return;
    }

    const tween = gsap.to(counter, {
      value,
      duration,
      ease: 'power1.out',
      onUpdate: updateText,
    });

    return () => tween.kill();
  }, {
    scope: elementRef,
    dependencies: [value, duration, decimals, prefix, suffix, reducedMotion],
  });

  return (
    <span {...props} ref={elementRef}>
      {formatValue(0, decimals, prefix, suffix)}
    </span>
  );
}
