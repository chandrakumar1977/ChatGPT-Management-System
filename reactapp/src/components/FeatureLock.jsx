import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import UpgradeModal from './UpgradeModal';

const FeatureLock = ({ feature, children, blur = true }) => {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  return (
    <>
      <div className="relative">
        <div 
          className={`absolute inset-0 bg-gray-900 bg-opacity-50 ${blur ? 'backdrop-blur-sm' : ''} flex items-center justify-center rounded-lg z-10 cursor-pointer`}
          onClick={() => setShowUpgradeModal(true)}
        >
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
              <Lock className="h-8 w-8 text-gray-700" />
            </div>
            <p className="text-white font-semibold text-lg mb-2">{feature}</p>
            <p className="text-gray-200 text-sm mb-4">Available for Premium users</p>
            <button
              onClick={() => setShowUpgradeModal(true)}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
            >
              Upgrade to Unlock
            </button>
          </div>
        </div>
        
        {/* Blurred/locked content */}
        <div className={blur ? 'filter blur-sm pointer-events-none' : 'opacity-50 pointer-events-none'}>
          {children}
        </div>
      </div>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        feature={feature}
      />
    </>
  );
};

export default FeatureLock;
