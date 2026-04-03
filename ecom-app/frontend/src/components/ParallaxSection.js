import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import '../styles/ParallaxSection.css';

const ParallaxSection = ({ children, offset = 50 }) => {
  const ref = useRef(null);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, offset]);

  return (
    <motion.div
      ref={ref}
      style={{ y }}
      className="parallax-section"
    >
      {children}
    </motion.div>
  );
};

export default ParallaxSection;
