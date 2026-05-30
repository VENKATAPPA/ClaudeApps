'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CardProps {
  title?: string;
  subtitle?: string;
  variant?: 'glass' | 'glass-dark';
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  variant = 'glass',
  children,
  className = '',
  hover = true,
  onClick,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const variantStyles = {
    glass: 'backdrop-blur-md bg-white/10 border border-white/20',
    'glass-dark': 'backdrop-blur-md bg-black/30 border border-white/10',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      whileHover={hover ? { y: -5, boxShadow: '0 20px 40px rgba(255, 0, 110, 0.2)' } : {}}
      className={`${variantStyles[variant]} p-6 rounded-xl transition-all duration-300 ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="text-lg font-bold text-white">{title}</h3>}
          {subtitle && <p className="text-sm text-gray-400 mt-1">{subtitle}</p>}
        </div>
      )}
      {children}
    </motion.div>
  );
};

export default Card;
