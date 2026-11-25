import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reducedMotion';

gsap.registerPlugin(useGSAP);
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  gsap.registerPlugin(ScrollTrigger);
}

export { prefersReducedMotion, useReducedMotion } from './reducedMotion';

export interface RevealOptions {
  duration?: number;
  delay?: number;
  distance?: number;
  start?: string;
}

export interface StaggerOptions extends RevealOptions {
  stagger?: number;
}

export interface CountUpOptions {
  from?: number;
  to: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  start?: string;
}

function makeScrollTrigger(trigger: Element, start: string) {
  return {
    trigger,
    start,
    toggleActions: 'play none none none',
    once: true,
  };
}

export function fadeUp(target: HTMLElement, options: RevealOptions = {}): gsap.core.Tween {
  const {
    duration = 0.7,
    delay = 0,
    distance = 22,
    start = 'top 85%',
  } = options;

  if (prefersReducedMotion()) {
    return gsap.set(target, { autoAlpha: 1, y: 0 });
  }

  return gsap.fromTo(
    target,
    { autoAlpha: 0, y: distance },
    {
      autoAlpha: 1,
      y: 0,
      duration,
      delay,
      ease: 'power3.out',
      clearProps: 'opacity,visibility,transform',
      scrollTrigger: makeScrollTrigger(target, start),
    },
  );
}

export function staggerReveal(
  targets: Element[],
  trigger: HTMLElement,
  options: StaggerOptions = {},
): gsap.core.Tween {
  const {
    duration = 0.65,
    delay = 0,
    distance = 18,
    stagger = 0.12,
    start = 'top 85%',
  } = options;

  if (prefersReducedMotion()) {
    return gsap.set(targets, { autoAlpha: 1, y: 0 });
  }

  return gsap.fromTo(
    targets,
    { autoAlpha: 0, y: distance },
    {
      autoAlpha: 1,
      y: 0,
      duration,
      delay,
      stagger,
      ease: 'power3.out',
      clearProps: 'opacity,visibility,transform',
      scrollTrigger: makeScrollTrigger(trigger, start),
    },
  );
}

export function formatCountUpValue(
  value: number,
  decimals = 0,
  prefix = '',
  suffix = '',
): string {
  return `${prefix}${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}${suffix}`;
}

export function countUp(target: HTMLElement, options: CountUpOptions): gsap.core.Tween {
  const {
    from = 0,
    to,
    duration = 1.2,
    decimals = 0,
    prefix = '',
    suffix = '',
    start = 'top 85%',
  } = options;
  const counter = { value: from };
  const updateText = () => {
    target.textContent = formatCountUpValue(counter.value, decimals, prefix, suffix);
  };

  if (prefersReducedMotion()) {
    counter.value = to;
    updateText();
    return gsap.set(counter, { value: to });
  }

  updateText();
  return gsap.to(counter, {
    value: to,
    duration,
    ease: 'power1.out',
    onUpdate: updateText,
    scrollTrigger: makeScrollTrigger(target, start),
  });
}
