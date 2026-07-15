import { Variants } from "framer-motion";

export const fadeUp: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1.0] }
  },
  exit: { 
    opacity: 0, 
    y: -8,
    transition: { duration: 0.25, ease: [0.55, 0.05, 0.68, 0.19] }
  }
};

export const pageTransition: Variants = {
  initial: { opacity: 0, scale: 0.98, y: 8 },
  animate: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1.0] }
  },
  exit: { 
    opacity: 0, 
    scale: 0.98, 
    y: -6,
    transition: { duration: 0.2, ease: [0.25, 0.1, 0.25, 1.0] }
  }
};

export const staggerContainer = (staggerChildren = 0.04): Variants => ({
  initial: {},
  animate: {
    transition: {
      staggerChildren,
    }
  }
});

export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { 
    opacity: 1, 
    scale: 1,
    transition: { duration: 0.25, ease: "easeOut" }
  },
  exit: { 
    opacity: 0, 
    scale: 0.95,
    transition: { duration: 0.2, ease: "easeIn" }
  }
};

export const slideInRight: Variants = {
  initial: { x: "100%", opacity: 0 },
  animate: { 
    x: 0, 
    opacity: 1,
    transition: { type: "spring", damping: 25, stiffness: 200 }
  },
  exit: { 
    x: "100%", 
    opacity: 0,
    transition: { duration: 0.2, ease: "easeIn" }
  }
};

export const pulseScale = {
  animate: {
    scale: [1, 1.02, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
};

export const buttonClick = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.98 },
};
