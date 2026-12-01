import { motion, type HTMLMotionProps } from "framer-motion";
import { useDeviceCapability } from '../../lib/useDeviceCapability';

type ButtonProps = HTMLMotionProps<"button"> & {
  variant?: 'primary' | 'secondary';
};

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  const { isMobile, isLowPower, prefersReducedMotion } = useDeviceCapability();
  const reduceInteractionMotion = isMobile || isLowPower || prefersReducedMotion;
  const styles = variant === 'primary'
    ? 'border border-[#2563EB] bg-[#2563EB] text-white shadow-md shadow-blue-950/15 hover:border-[#1D4ED8] hover:bg-[#1D4ED8] active:border-[#1E40AF] active:bg-[#1E40AF] focus-visible:outline-[#2563EB]'
    : 'border border-blue-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-[#2563EB]';

  return (
    <motion.button
      whileHover={reduceInteractionMotion ? undefined : { scale: 1.02 }}
      whileTap={reduceInteractionMotion ? undefined : { scale: 0.98 }}
      {...props}
      className={`min-h-11 rounded-[11px] px-4 py-2 font-semibold transition-colors duration-200 ${styles} ${className}`}
    />
  );
}
