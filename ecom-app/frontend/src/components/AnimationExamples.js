import React from 'react';
import { motion } from 'framer-motion';
import AnimatedCard from './AnimatedCard';
import Timeline from './Timeline';
import ParallaxSection from './ParallaxSection';
import {
  containerVariants,
  staggerItem,
  fadeInUpVariants,
  slideInLeftVariants,
  slideInRightVariants,
  scaleInVariants,
} from '../utils/animations';
import '../styles/AnimationExamples.css';

/**
 * AnimationExamples Component
 * 
 * This component demonstrates all available animation patterns
 * Use these examples as templates for your own implementations
 */

export function StaggeredList() {
  const items = ['Item 1', 'Item 2', 'Item 3', 'Item 4', 'Item 5'];

  return (
    <div className="example-section">
      <h2>Staggered List Animation</h2>
      <motion.div
        className="list-container"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.3 }}
      >
        {items.map((item, i) => (
          <motion.div
            key={i}
            className="list-item"
            variants={staggerItem}
          >
            {item}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export function AnimatedCardGrid() {
  const products = [
    {
      id: 1,
      image: 'https://via.placeholder.com/300x300?text=Product+1',
      title: 'Premium Headphones',
      description: 'High-quality audio with noise cancellation',
      price: 4999,
      rating: 4,
    },
    {
      id: 2,
      image: 'https://via.placeholder.com/300x300?text=Product+2',
      title: 'Wireless Mouse',
      description: 'Ergonomic design with precision tracking',
      price: 1999,
      rating: 5,
    },
    {
      id: 3,
      image: 'https://via.placeholder.com/300x300?text=Product+3',
      title: 'USB-C Hub',
      description: 'Multi-port connectivity solution',
      price: 2999,
      rating: 4,
    },
  ];

  return (
    <div className="example-section">
      <h2>Animated Card Grid</h2>
      <motion.div
        className="card-grid"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.2 }}
      >
        {products.map((product, i) => (
          <motion.div key={product.id} variants={staggerItem}>
            <AnimatedCard
              image={product.image}
              title={product.title}
              description={product.description}
              price={product.price}
              rating={product.rating}
              badge="Sale"
              index={i}
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export function TimelineExample() {
  const events = [
    {
      year: 2020,
      title: 'Company Founded',
      description: 'Started with a vision to revolutionize e-commerce',
      image: 'https://via.placeholder.com/400x250?text=2020',
    },
    {
      year: 2021,
      title: 'First 1000 Customers',
      description: 'Reached our first milestone with amazing community support',
      image: 'https://via.placeholder.com/400x250?text=2021',
    },
    {
      year: 2022,
      title: 'Product Launch',
      description: 'Launched our flagship product line',
      image: 'https://via.placeholder.com/400x250?text=2022',
    },
    {
      year: 2024,
      title: 'Market Leader',
      description: 'Became the leading platform in our category',
      image: 'https://via.placeholder.com/400x250?text=2024',
    },
  ];

  return (
    <div className="example-section">
      <h2>Timeline Animation</h2>
      <Timeline items={events} />
    </div>
  );
}

export function ParallaxExample() {
  return (
    <div className="example-section">
      <h2>Parallax Scrolling Effect</h2>
      <ParallaxSection offset={50}>
        <div className="parallax-content">
          <h3>Scroll Down to See Parallax Effect</h3>
          <p>This content moves smoothly as you scroll</p>
        </div>
      </ParallaxSection>
    </div>
  );
}

export function SlidingElements() {
  return (
    <div className="example-section">
      <h2>Slide In Animations</h2>
      <div className="sliding-container">
        <motion.div
          className="slide-item slide-left"
          variants={slideInLeftVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false }}
        >
          Slides from Left
        </motion.div>

        <motion.div
          className="slide-item slide-right"
          variants={slideInRightVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false }}
        >
          Slides from Right
        </motion.div>
      </div>
    </div>
  );
}

export function FadeUpElements() {
  const items = [
    'Fade and slide up from bottom',
    'Each item animates with a delay',
    'Creates a cascading effect',
    'Perfect for describing features',
  ];

  return (
    <div className="example-section">
      <h2>Fade Up Animations</h2>
      <div className="fadeup-container">
        {items.map((item, i) => (
          <motion.div
            key={i}
            className="fadeup-item"
            custom={i}
            variants={fadeInUpVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false }}
          >
            {item}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function ScaleInExample() {
  return (
    <div className="example-section">
      <h2>Scale In Animation</h2>
      <motion.div
        className="scale-item"
        variants={scaleInVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false }}
      >
        <div className="scale-content">
          Scale In Effect
        </div>
      </motion.div>
    </div>
  );
}

export function ButtonInteractions() {
  return (
    <div className="example-section">
      <h2>Interactive Button Animations</h2>
      <div className="button-grid">
        <motion.button
          className="btn-primary"
          whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)' }}
          whileTap={{ scale: 0.95 }}
        >
          Primary Button
        </motion.button>

        <motion.button
          className="btn-secondary"
          whileHover={{ scale: 1.05, backgroundColor: '#764ba2' }}
          whileTap={{ scale: 0.95 }}
        >
          Secondary Button
        </motion.button>

        <motion.button
          className="btn-outline"
          whileHover={{ scale: 1.05, color: '#667eea', borderColor: '#667eea' }}
          whileTap={{ scale: 0.95 }}
        >
          Outline Button
        </motion.button>
      </div>
    </div>
  );
}

export function HoverLiftCard() {
  return (
    <div className="example-section">
      <h2>Hover Lift Effect</h2>
      <motion.div
        className="lift-card"
        whileHover={{ y: -15, boxShadow: '0 30px 60px rgba(0, 0, 0, 0.15)' }}
        transition={{ duration: 0.3 }}
      >
        <div className="card-image">
          <motion.img
            src="https://via.placeholder.com/300x200"
            alt="Card"
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.4 }}
          />
        </div>
        <div className="card-text">
          <h3>Hover Lift Card</h3>
          <p>This card lifts and scales smoothly on hover</p>
        </div>
      </motion.div>
    </div>
  );
}

export function LoadingAnimation() {
  return (
    <div className="example-section">
      <h2>Loading State Animation</h2>
      <div className="loading-container">
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={i}
            className="skeleton-card"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <div className="skeleton-img" />
            <div className="skeleton-text" />
            <div className="skeleton-text short" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export function TabAnimation() {
  const [activeTab, setActiveTab] = React.useState(0);
  const tabs = ['Overview', 'Details', 'Reviews', 'FAQ'];
  const content = [
    'This is the overview tab content',
    'This is the details tab content',
    'This is the reviews tab content',
    'This is the FAQ tab content',
  ];

  return (
    <div className="example-section">
      <h2>Animated Tabs</h2>
      <div className="tabs-container">
        <div className="tabs-header">
          {tabs.map((tab, i) => (
            <motion.button
              key={i}
              className={`tab-button ${activeTab === i ? 'active' : ''}`}
              onClick={() => setActiveTab(i)}
              whileHover={{ color: '#667eea' }}
              whileTap={{ scale: 0.95 }}
            >
              {tab}
              {activeTab === i && (
                <motion.div className="tab-underline" layoutId="underline" />
              )}
            </motion.button>
          ))}
        </div>
        <motion.div
          className="tabs-content"
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          {content[activeTab]}
        </motion.div>
      </div>
    </div>
  );
}

export default function AnimationExamples() {
  return (
    <div className="animation-examples">
      <div className="header">
        <h1>Animation Examples & Patterns</h1>
        <p>Copy & paste these examples into your components</p>
      </div>

      <StaggeredList />
      <AnimatedCardGrid />
      <TimelineExample />
      <ParallaxExample />
      <SlidingElements />
      <FadeUpElements />
      <ScaleInExample />
      <ButtonInteractions />
      <HoverLiftCard />
      <LoadingAnimation />
      <TabAnimation />

      <div className="footer">
        <p>
          Use these patterns as templates for your own components.
          Customize colors, durations, and effects as needed.
        </p>
      </div>
    </div>
  );
}
