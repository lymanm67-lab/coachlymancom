import { motion, type Variants } from "framer-motion";
import { type ReactNode } from "react";

interface StaggerChildrenProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  once?: boolean;
}

const containerVariants: Variants = {
  hidden: {},
  visible: (staggerDelay: number) => ({
    transition: { staggerChildren: staggerDelay, delayChildren: 0.1 },
  }),
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
  },
};

const StaggerChildren = ({ children, className = "", staggerDelay = 0.1, once = true }: StaggerChildrenProps) => (
  <motion.div
    variants={containerVariants}
    custom={staggerDelay}
    initial="hidden"
    whileInView="visible"
    viewport={{ once, amount: 0.15 }}
    className={className}
  >
    {children}
  </motion.div>
);

export default StaggerChildren;
