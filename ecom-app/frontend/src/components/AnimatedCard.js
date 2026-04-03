import React from 'react';
import { motion } from 'framer-motion';
import { cardVariants } from '../utils/animations';
import '../styles/AnimatedCard.css';

const AnimatedCard = ({
  image,
  title,
  description,
  price,
  onHover,
  onClick,
  badge,
  rating,
  index,
}) => {
  return (
    <motion.div
      className="animated-card"
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      whileHover="hover"
      viewport={{ once: false, amount: 0.3 }}
      onClick={onClick}
      custom={index}
    >
      <div className="card-image-container">
        <motion.img
          src={image}
          alt={title}
          className="card-image"
          whileHover={{ scale: 1.1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
        {badge && (
          <motion.div
            className="card-badge"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            {badge}
          </motion.div>
        )}
        <div className="card-overlay" />
      </div>

      <motion.div
        className="card-content"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        viewport={{ once: false }}
      >
        <div className="card-title-section">
          <h3 className="card-title">{title}</h3>
          {rating && (
            <div className="card-rating">
              <span className="stars">{'⭐'.repeat(rating)}</span>
              <span className="rating-value">{rating}.0</span>
            </div>
          )}
        </div>

        {description && (
          <p className="card-description">{description}</p>
        )}

        <div className="card-footer">
          {price && (
            <motion.div
              className="card-price"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              ₹{price}
            </motion.div>
          )}
          <motion.button
            className="card-button"
            whileHover={{ scale: 1.05, backgroundColor: "#2196F3" }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            View Details
          </motion.button>
        </div>
      </motion.div>

      <div className="card-glow" />
    </motion.div>
  );
};

export default AnimatedCard;
