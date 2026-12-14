"use client";

import { motion } from "framer-motion";

/** Rejoué à chaque navigation : apparition du contenu après le rideau. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.main>
  );
}
