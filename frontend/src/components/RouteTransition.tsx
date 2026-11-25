import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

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
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={routeKey}
        initial={reduceMotion ? false : { opacity: 0, y: distance }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -Math.min(distance, 4) }}
        transition={{ duration: reduceMotion ? 0.01 : duration, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
