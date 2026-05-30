'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface Badge Props {
  text: string;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'primary';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<Badge> = ({
  text,
  variant = 'primary',
  size = 'md',
  icon,
  className = '',
}) => {
  const variantStyles = {
    success: 'bg-green-500/20 border border-green-500/50 text-green-400',
    warning: 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-400',
    error: 'bg-red-500/20 border border-red-500/50 text-red-400',
    info: 'bg-blue-500/20 border border-blue-500/50 text-blue-400',
    primary: 'bg-primary/20 border border-primary/50 text-primary',
  };

  const sizeStyles = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`${variantStyles[variant]} ${sizeStyles[size]} rounded-full font-semibold inline-flex items-center gap-2 ${className}`}
    >
      {icon && icon}
      {text}
    </motion.div>
  );
};

export default Badge;
