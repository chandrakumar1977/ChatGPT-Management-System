import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { conversationAPI, analyticsAPI, promptAPI, userAPI } from '../services/api';
import { 
  MessageSquare, TrendingUp, FileText, Clock, 
  ArrowLeft, Sparkles, BarChart3, Zap, Award, Activity
} from 'lucide-react';
import { formatRelativeTime, getRoleBadgeColor, getSubscriptionBadgeColor } from '../utils/helpers';
import '../styles/Dashboard.css';

const UserDashboardView = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalConversations: 0,
    totalPrompts: 0,
    totalMessages: 0,
    recentConversations: [],
    topPrompts: [],
    analytics: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserDashboardData();
  }, [userId]);

  const fetchUserDashboardData = async () => {
    try {
      setLoading(true);
      const [userRes, conversationsRes, userPromptsRes, topPromptsRes, analyticsRes] = await Promise.all([
        userAPI.getById(userId),
        conversationAPI.getByUser(userId, { page: 0, size: 5, sortBy: 'updatedDate', sortDir: 'DESC' }),
        promptAPI.getByUser(userId, { page: 0, size: 1 }),
        promptAPI.getByUser(userId, { page: 0, size: 5 }),
        analyticsAPI.getByUser(userId),
      ]);

      setUser(userRes.data);
      setStats({
        totalConversations: conversationsRes.data.totalElements || 0,
        totalPrompts: userPromptsRes.data.totalElements || 0,
        totalMessages: analyticsRes.data?.totalMessages || 0,
        recentConversations: conversationsRes.data.content || [],
        topPrompts: topPromptsRes.data.content || [],
        analytics: analyticsRes.data || null,
      });
    } catch (error) {
      console.error('Error fetching user dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">User Not Found</h2>
          <p className="text-gray-600 mb-4">The user you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/admin')}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            ← Back to Admin Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/admin')}
        className="flex items-center text-gray-600 hover:text-gray-900 font-medium"
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Back to Admin Dashboard
      </button>

      {/* User Info Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-2">
                {user.username}'s Dashboard
              </h1>
              <p className="text-blue-100 mb-2">{user.email}</p>
              <div className="flex items-center space-x-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(user.role)}`}>
                  {user.role}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getSubscriptionBadgeColor(user.subscriptionTier)}`}>
                  {user.subscriptionTier}
                </span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <MessageSquare className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.totalConversations}</h3>
          <p className="text-gray-600 text-sm">Total Conversations</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Activity className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.totalMessages}</h3>
          <p className="text-gray-600 text-sm">Total Messages</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.totalPrompts}</h3>
          <p className="text-gray-600 text-sm">Saved Prompts</p>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {stats.analytics?.averageResponseTime?.toFixed(0) || 0}ms
          </h3>
          <p className="text-gray-600 text-sm">Avg Response Time</p>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">User Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center">
              <MessageSquare className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-900">{stats.totalConversations}</h3>
              <p className="text-sm text-gray-600">Conversations</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-yellow-100 rounded-xl flex items-center justify-center">
              <Zap className="h-8 w-8 text-yellow-600" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-900">
                {(stats.totalMessages * 150).toLocaleString()}
              </h3>
              <p className="text-sm text-gray-600">Tokens Used</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-purple-100 rounded-xl flex items-center justify-center">
              <Award className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h3 className="text-3xl font-bold text-gray-900">{stats.totalPrompts}</h3>
              <p className="text-sm text-gray-600">Prompts Created</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Conversations */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Conversations</h2>
          </div>
          <div className="space-y-4">
            {stats.recentConversations.length > 0 ? (
              stats.recentConversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className="block p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{conversation.title}</h3>
                    <span className="text-xs text-gray-500">{formatRelativeTime(conversation.updatedDate)}</span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span className="flex items-center">
                      <MessageSquare className="h-4 w-4 mr-1" />
                      {conversation.messageCount || 0} messages
                    </span>
                    <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                      {conversation.category || 'General'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No conversations yet</p>
            )}
          </div>
        </div>

        {/* User's Prompts */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">User's Prompts</h2>
          </div>
          <div className="space-y-4">
            {stats.topPrompts.length > 0 ? (
              stats.topPrompts.map((prompt) => (
                <div
                  key={prompt.id}
                  className="block p-4 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">{prompt.title}</h3>
                    <span className="text-xs text-gray-500">
                      {prompt.usageCount || 0} uses
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2">{prompt.template}</p>
                  <div className="mt-2 flex items-center space-x-2">
                    <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                      {prompt.category || 'General'}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs ${prompt.isPublic ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {prompt.isPublic ? 'Public' : 'Private'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No prompts created yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboardView;
