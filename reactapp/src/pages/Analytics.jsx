import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI, conversationAPI, promptAPI } from '../services/api';
import { 
  BarChart3, TrendingUp, MessageSquare, Clock, 
  Users, Zap, Activity, Award, Lock, Crown 
} from 'lucide-react';
import '../styles/Analytics.css';
import { useSubscription } from '../hooks/useSubscription';

const Analytics = () => {
  const { user } = useAuth();
  const { canAccessFeature, isPremium, isEnterprise } = useSubscription();
  const [analytics, setAnalytics] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const hasAccess = canAccessFeature('analytics');

  useEffect(() => {
    if (hasAccess) {
      fetchAnalytics();
    } else {
      setLoading(false);
    }
  }, [hasAccess]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      // Fetch user's conversations, prompts, and analytics data
      const [conversationsRes, promptsRes, analyticsRes] = await Promise.all([
        conversationAPI.getByUser(user.id, { page: 0, size: 1000 }), // Get all conversations
        promptAPI.getByUser(user.id, { page: 0, size: 1000 }), // Get all prompts
        analyticsAPI.getByUser(user.id), // Get analytics data (includes totalMessages)
      ]);
      
      // Handle paginated response structure
      const conversations = conversationsRes.data?.content || conversationsRes.data || [];
      const prompts = promptsRes.data?.content || promptsRes.data || [];
      const totalConversationsCount = conversationsRes.data?.totalElements || conversations.length;
      const totalPromptsCount = promptsRes.data?.totalElements || prompts.length;
      const analyticsData = analyticsRes.data || {};
      
      console.log('📊 API Response:', {
        conversationsRes: conversationsRes.data,
        promptsRes: promptsRes.data,
        analyticsRes: analyticsData,
        conversationsArray: conversations,
        promptsArray: prompts
      });
      
      // Get total messages from analytics API (backend calculates this)
      const totalMessages = analyticsData.totalMessages || 0;
      
      // Calculate average response time
      const avgResponseTime = analyticsData.averageResponseTime || (totalConversationsCount > 0 ? 250 : 0);
      
      // Count prompts created today
      const today = new Date().toDateString();
      const promptsCreatedToday = prompts.filter(prompt => {
        const promptDate = new Date(prompt.createdDate).toDateString();
        return promptDate === today;
      }).length;
      
      setUserStats({
        totalConversations: totalConversationsCount,
        totalMessages: totalMessages,
        averageResponseTime: avgResponseTime,
        promptsCreated: promptsCreatedToday,
        totalPrompts: totalPromptsCount,
        messagesThisWeek: Math.min(totalMessages, 50), // Estimate
        messagesThisMonth: totalMessages,
      });
      
      // Set analytics data (for overall stats)
      setAnalytics({
        totalConversations: totalConversationsCount,
        totalMessages: totalMessages,
        averageResponseTime: avgResponseTime,
        totalTokensUsed: totalMessages * 150, // Estimate: 150 tokens per message
      });
      
      console.log('✓ Analytics loaded:', {
        conversations: totalConversationsCount,
        messages: totalMessages,
        prompts: totalPromptsCount,
        promptsToday: promptsCreatedToday
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      // Set default values on error
      setUserStats({
        totalConversations: 0,
        totalMessages: 0,
        averageResponseTime: 0,
        promptsCreated: 0,
        totalPrompts: 0,
        messagesThisWeek: 0,
        messagesThisMonth: 0,
      });
      setAnalytics({
        totalConversations: 0,
        totalMessages: 0,
        averageResponseTime: 0,
        totalTokensUsed: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  // Check if user can access analytics - render lock screen if not
  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Lock className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Premium Feature</h2>
          <p className="text-gray-600 mb-6">
            Analytics dashboard is available for <span className="font-semibold text-blue-600">Premium</span> and <span className="font-semibold text-purple-600">Enterprise</span> users only.
          </p>
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Unlock Analytics to get:</h3>
            <ul className="text-sm text-gray-700 space-y-2 text-left">
              <li className="flex items-center">
                <BarChart3 className="h-4 w-4 mr-2 text-blue-600" />
                Detailed conversation statistics
              </li>
              <li className="flex items-center">
                <TrendingUp className="h-4 w-4 mr-2 text-blue-600" />
                Usage trends and insights
              </li>
              <li className="flex items-center">
                <Activity className="h-4 w-4 mr-2 text-blue-600" />
                Performance metrics
              </li>
            </ul>
          </div>
          <Link
            to="/profile?tab=subscription"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
          >
            <Crown className="h-5 w-5 mr-2" />
            Upgrade to Premium
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const stats = [
    {
      name: 'Total Conversations',
      value: userStats?.totalConversations || 0,
      icon: MessageSquare,
      color: 'blue',
      description: 'All your conversations',
    },
    {
      name: 'Total Messages',
      value: userStats?.totalMessages || 0,
      icon: Activity,
      color: 'green',
      description: 'Messages sent & received',
    },
    {
      name: 'Avg Response Time',
      value: `${userStats?.averageResponseTime || 0}ms`,
      icon: Clock,
      color: 'purple',
      description: 'Average AI response time',
    },
    {
      name: 'Prompts Created',
      value: userStats?.promptsCreated || 0,
      icon: Award,
      color: 'orange',
      description: 'Prompt templates created',
    },
  ];

  const userMetrics = [
    {
      name: 'Your Conversations',
      value: userStats?.totalConversations || 0,
      icon: MessageSquare,
      color: 'blue',
    },
    {
      name: 'Total Tokens Used',
      value: (analytics?.totalTokensUsed || 0).toLocaleString(),
      icon: Zap,
      color: 'yellow',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600 mt-1">Track your AI conversation metrics and performance</p>
      </div>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const colorClasses = {
            blue: 'bg-blue-100 text-blue-600',
            green: 'bg-green-100 text-green-600',
            purple: 'bg-purple-100 text-purple-600',
            orange: 'bg-orange-100 text-orange-600',
          };

          return (
            <div key={stat.name} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses[stat.color]}`}>
                  <Icon className="h-6 w-6" />
                </div>
                {/* Removed static change percentage */}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-sm font-medium text-gray-900">{stat.name}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
            </div>
          );
        })}
      </div>

      {/* User Metrics */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Your Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {userMetrics.map((metric) => {
            const Icon = metric.icon;
            const colorClasses = {
              blue: 'bg-blue-100 text-blue-600',
              yellow: 'bg-yellow-100 text-yellow-600',
              green: 'bg-green-100 text-green-600',
            };

            return (
              <div key={metric.name} className="flex items-center space-x-4">
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${colorClasses[metric.color]}`}>
                  <Icon className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-gray-900">{metric.value}</h3>
                  <p className="text-sm text-gray-600">{metric.name}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts Placeholder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Conversation Trends</h2>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-600">Chart visualization would go here</p>
              <p className="text-sm text-gray-500 mt-1">Use recharts or chart.js for implementation</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Response Time Analysis</h2>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-600">Chart visualization would go here</p>
              <p className="text-sm text-gray-500 mt-1">Use recharts or chart.js for implementation</p>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Summary */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">Activity Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-blue-100 mb-2">This Week</p>
            <p className="text-3xl font-bold">{userStats?.messagesThisWeek || 0} Messages</p>
          </div>
          <div>
            <p className="text-blue-100 mb-2">This Month</p>
            <p className="text-3xl font-bold">{userStats?.messagesThisMonth || 0} Messages</p>
          </div>
          <div>
            <p className="text-blue-100 mb-2">Total Conversations</p>
            <p className="text-3xl font-bold">{userStats?.totalConversations || 0}</p>
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Performance Insights</h2>
        <div className="space-y-4">
          {userStats?.totalConversations > 10 && (
            <div className="flex items-start space-x-4 p-4 bg-green-50 rounded-lg">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Great Progress!</h3>
                <p className="text-sm text-gray-600">You've created {userStats.totalConversations} conversations. Keep it up!</p>
              </div>
            </div>
          )}
          {userStats?.totalMessages > 50 && (
            <div className="flex items-start space-x-4 p-4 bg-blue-50 rounded-lg">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Activity className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Active User</h3>
                <p className="text-sm text-gray-600">You've sent {userStats.totalMessages} messages across all conversations</p>
              </div>
            </div>
          )}
          {userStats?.promptsCreated > 0 && (
            <div className="flex items-start space-x-4 p-4 bg-purple-50 rounded-lg">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Award className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Prompt Creator</h3>
                <p className="text-sm text-gray-600">You've created {userStats.promptsCreated} prompt templates today</p>
              </div>
            </div>
          )}
          {(!userStats?.totalConversations || userStats.totalConversations === 0) && (
            <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <MessageSquare className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Get Started</h3>
                <p className="text-sm text-gray-600">Start your first conversation to see insights here</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
