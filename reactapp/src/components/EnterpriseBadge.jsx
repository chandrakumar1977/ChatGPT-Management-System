import React from 'react';
import { Building2, Crown, Zap } from 'lucide-react';

const EnterpriseBadge = ({ tier, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1';
  
  if (tier === 'ENTERPRISE') {
    return (
      <span className={`inline-flex items-center rounded-full font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 text-white ${sizeClasses}`}>
        <Building2 className="h-3 w-3 mr-1" />
        ENTERPRISE
      </span>
    );
  }
  
  if (tier === 'PREMIUM') {
    return (
      <span className={`inline-flex items-center rounded-full font-semibold bg-gradient-to-r from-yellow-500 to-orange-500 text-white ${sizeClasses}`}>
        <Crown className="h-3 w-3 mr-1" />
        PREMIUM
      </span>
    );
  }
  
  return (
    <span className={`inline-flex items-center rounded-full font-semibold bg-gray-200 text-gray-700 ${sizeClasses}`}>
      <Zap className="h-3 w-3 mr-1" />
      FREE
    </span>
  );
};

export default EnterpriseBadge;
