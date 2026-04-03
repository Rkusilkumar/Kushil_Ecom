import React from 'react';
import { motion } from 'framer-motion';
import { staggerContainer, staggerItem } from '../utils/animations';
import '../styles/Timeline.css';

const Timeline = ({ items }) => {
  return (
    <motion.div
      className="timeline-container"
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.2 }}
    >
      {items.map((item, index) => (
        <motion.div
          key={index}
          className="timeline-item"
          variants={staggerItem}
        >
          <motion.div
            className="timeline-dot"
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            viewport={{ once: false }}
          >
            <span className="dot-inner" />
          </motion.div>

          <motion.div
            className="timeline-content"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 + 0.1, duration: 0.5 }}
            viewport={{ once: false }}
          >
            <div className="timeline-year">{item.year}</div>
            <h4 className="timeline-title">{item.title}</h4>
            <p className="timeline-description">{item.description}</p>
            {item.image && (
              <motion.img
                src={item.image}
                alt={item.title}
                className="timeline-image"
                whileHover={{ scale: 1.05 }}
              />
            )}
          </motion.div>
        </motion.div>
      ))}
    </motion.div>
  );
};

export default Timeline;
