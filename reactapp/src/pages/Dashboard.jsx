import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { conversationAPI, analyticsAPI, promptAPI } from '../services/api';
import { 
  MessageSquare, TrendingUp, FileText, Clock, 
  ArrowRight, Sparkles, BarChart3 
} from 'lucide-react';
import { formatRelativeTime } from '../utils/helpers';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalConversations: 0,
    totalPrompts: 0,
    recentConversations: [],
    topPrompts: [],
    analytics: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [conversationsRes, userPromptsRes, topPromptsRes, analyticsRes] = await Promise.all([
        conversationAPI.getByUser(user.id, { page: 0, size: 5, sortBy: 'updatedDate', sortDir: 'DESC' }),
        promptAPI.getByUser(user.id, { page: 0, size: 1 }),
        promptAPI.getTop(),
        analyticsAPI.getByUser(user.id), // Changed from getOverall() to getByUser()
      ]);

      setStats({
        totalConversations: conversationsRes.data.totalElements || 0,
        totalPrompts: userPromptsRes.data.totalElements || 0,
        recentConversations: conversationsRes.data.content || [],
        topPrompts: topPromptsRes.data || [],
        analytics: analyticsRes.data || null,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user?.username}! 👋
        </h1>
        <p className="text-blue-100 mb-6">
          Here's what's happening with your AI conversations today.
        </p>
        <div className="flex space-x-4">
          <Link
            to="/direct-chat"
            className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors inline-flex items-center"
          >
            <Sparkles className="mr-2 h-5 w-5" />
            Start New Chat
          </Link>
          <Link
            to="/conversations"
            className="bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-800 transition-colors inline-flex items-center"
          >
            View All Conversations
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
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
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {stats.analytics?.totalMessages || 0}
          </h3>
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
              <BarChart3 className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {stats.analytics?.averageResponseTime?.toFixed(0) || 0}ms
          </h3>
          <p className="text-gray-600 text-sm">Avg Response Time</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Conversations */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Conversations</h2>
            <Link to="/conversations" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {stats.recentConversations.length > 0 ? (
              stats.recentConversations.map((conversation) => (
                <Link
                  key={conversation.id}
                  to={`/conversations/${conversation.id}`}
                  className="block p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{conversation.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {formatRelativeTime(conversation.updatedDate)}
                        </span>
                        <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                          {conversation.category}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400" />
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No conversations yet</p>
                <Link to="/chat" className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2 inline-block">
                  Start your first conversation
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Top Prompts */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Popular Prompts</h2>
            <Link to="/prompts" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {stats.topPrompts.length > 0 ? (
              stats.topPrompts.slice(0, 5).map((prompt) => (
                <div
                  key={prompt.id}
                  className="p-4 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{prompt.title}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{prompt.template}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 mt-2">
                        <span>Used {prompt.usageCount} times</span>
                        <span className="px-2 py-1 bg-gray-100 rounded">
                          {prompt.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No prompts available</p>
                <Link to="/prompts" className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2 inline-block">
                  Create your first prompt
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/chat"
            className="p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-all text-center"
          >
            <Sparkles className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h3 className="font-semibold text-gray-900">New Conversation</h3>
            <p className="text-sm text-gray-600 mt-1">Start chatting with AI</p>
          </Link>
          <Link
            to="/prompts"
            className="p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-purple-500 hover:bg-purple-50 transition-all text-center"
          >
            <FileText className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Create Prompt</h3>
            <p className="text-sm text-gray-600 mt-1">Save reusable templates</p>
          </Link>
          <Link
            to="/analytics"
            className="p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-green-500 hover:bg-green-50 transition-all text-center"
          >
            <BarChart3 className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h3 className="font-semibold text-gray-900">View Analytics</h3>
            <p className="text-sm text-gray-600 mt-1">Track your progress</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
