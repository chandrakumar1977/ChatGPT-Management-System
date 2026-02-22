import { useAuth } from '../context/AuthContext';

export const useSubscription = () => {
  const { user } = useAuth();

  const limits = {
    FREE: {
      maxConversations: 50,
      maxMessagesPerDay: 20, // Updated to match SRS requirement
      aiModels: ['Gemini-2.0-Flash'],
      features: {
        analytics: false,
        export: false,
        collaboration: false,
        prioritySupport: false,
      }
    },
    PREMIUM: {
      maxConversations: -1, // Unlimited
      maxMessagesPerDay: -1, // Unlimited
      aiModels: ['Gemini-2.0-Flash', 'GPT-4', 'Claude'],
      features: {
        analytics: true,
        export: true,
        collaboration: true,
        prioritySupport: true,
      }
    },
    ENTERPRISE: {
      maxConversations: -1,
      maxMessagesPerDay: -1,
      aiModels: ['Gemini-2.0-Flash', 'GPT-4', 'Claude', 'GPT-4-Turbo'],
      features: {
        analytics: true,
        export: true,
        collaboration: true,
        prioritySupport: true,
        customModels: true,
        apiAccess: true,
      }
    }
  };

  // Fallback: Check role if subscriptionTier is not set (for migration)
  const effectiveTier = user?.subscriptionTier || 
    (user?.role === 'PREMIUM_USER' ? 'PREMIUM' : 'FREE');

  const userLimits = limits[effectiveTier];

  const canAccessFeature = (feature) => {
    return userLimits.features[feature] || false;
  };

  const canUseAIModel = (model) => {
    return userLimits.aiModels.includes(model);
  };

  const hasReachedLimit = (current, limitType) => {
    const limit = userLimits[limitType];
    if (limit === -1) return false; // Unlimited
    return current >= limit;
  };

  const getRemainingCount = (current, limitType) => {
    const limit = userLimits[limitType];
    if (limit === -1) return 'Unlimited';
    return Math.max(0, limit - current);
  };

  const getUsagePercentage = (current, limitType) => {
    const limit = userLimits[limitType];
    if (limit === -1) return 0;
    return Math.min(100, (current / limit) * 100);
  };

  return {
    userLimits,
    canAccessFeature,
    canUseAIModel,
    hasReachedLimit,
    getRemainingCount,
    getUsagePercentage,
    isPremium: effectiveTier === 'PREMIUM' || effectiveTier === 'ENTERPRISE',
    isFree: effectiveTier === 'FREE',
    isEnterprise: effectiveTier === 'ENTERPRISE',
    subscriptionTier: effectiveTier,
  };
};

export default useSubscription;
