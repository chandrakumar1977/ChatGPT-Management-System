import React from 'react';
import { Link } from 'react-router-dom';
import { X, Crown, Check, Sparkles } from 'lucide-react';

const UpgradeModal = ({ isOpen, onClose, feature = 'this feature' }) => {
  if (!isOpen) return null;

  const premiumFeatures = [
    'Unlimited conversations',
    'Advanced AI models (GPT-4, Claude)',
    'Analytics dashboard',
    'Export conversations',
    'Priority support',
    'Collaboration features',
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-8 relative animate-fadeIn">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Crown className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Upgrade to Premium
          </h2>
          <p className="text-gray-600">
            Unlock <span className="font-semibold text-blue-600">{feature}</span> and many more features
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 mb-6 border border-blue-100">
          <div className="text-center mb-4">
            <div className="flex items-center justify-center mb-2">
              <Sparkles className="h-6 w-6 text-purple-600 mr-2" />
              <span className="text-sm font-semibold text-purple-600 uppercase tracking-wide">
                Premium Plan
              </span>
            </div>
            <div>
              <span className="text-5xl font-bold text-gray-900">$19</span>
              <span className="text-gray-600 text-lg">/month</span>
            </div>
          </div>
          
          <ul className="space-y-3">
            {premiumFeatures.map((feat, index) => (
              <li key={index} className="flex items-start text-gray-700">
                <Check className="h-5 w-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <Link
            to="/profile?tab=subscription"
            onClick={onClose}
            className="block w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold text-center hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
          >
            Upgrade Now
          </Link>
          <button
            onClick={onClose}
            className="block w-full py-3 text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpgradeModal;
