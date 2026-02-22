import React from 'react';
import { Crown, Zap } from 'lucide-react';

const PremiumBadge = ({ size = 'sm', variant = 'premium' }) => {
  const sizes = {
    xs: 'px-1.5 py-0.5 text-xs',
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  const iconSizes = {
    xs: 'h-2.5 w-2.5',
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const variants = {
    premium: {
      bg: 'bg-gradient-to-r from-yellow-400 to-orange-500',
      text: 'text-white',
      icon: Crown,
      label: 'PREMIUM',
    },
    enterprise: {
      bg: 'bg-gradient-to-r from-purple-600 to-indigo-600',
      text: 'text-white',
      icon: Zap,
      label: 'ENTERPRISE',
    },
    free: {
      bg: 'bg-gray-100',
      text: 'text-gray-700',
      icon: null,
      label: 'FREE',
    },
  };

  const config = variants[variant] || variants.premium;
  const Icon = config.icon;

  return (
    <span 
      className={`inline-flex items-center ${sizes[size]} ${config.bg} ${config.text} rounded-full font-semibold shadow-sm`}
    >
      {Icon && <Icon className={`${iconSizes[size]} mr-1`} />}
      {config.label}
    </span>
  );
};

export default PremiumBadge;
