import { motion } from "framer-motion";
import type { ReactNode } from 'react';
import { useDeviceCapability } from '../../lib/useDeviceCapability';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { isMobile, isLowPower, prefersReducedMotion } = useDeviceCapability();
  const reduceMotion = isMobile || isLowPower || prefersReducedMotion;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.18 }}
      className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-violet-100 ${className}`}
    >
      {children}
    </motion.div>
  );
}
