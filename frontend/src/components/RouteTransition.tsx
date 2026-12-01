import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useDeviceCapability } from '../lib/useDeviceCapability';

type RouteTransitionProps = {
  routeKey: string;
  children: ReactNode;
  duration?: number;
  distance?: number;
};

export function RouteTransition({
  routeKey,
  children,
  duration = 0.22,
  distance = 8,
}: RouteTransitionProps) {
  const { isMobile, isLowPower, prefersReducedMotion } = useDeviceCapability();
  const reduceMotion = prefersReducedMotion || isLowPower;
  const transitionDuration = reduceMotion ? 0.01 : isMobile ? Math.min(duration, 0.12) : duration;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={routeKey}
        initial={reduceMotion ? false : { opacity: 0, y: distance }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -Math.min(distance, 4) }}
        transition={{ duration: transitionDuration, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
