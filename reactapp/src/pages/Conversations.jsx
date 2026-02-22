import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { conversationAPI } from '../services/api';
import Pagination from '../components/Pagination';
import { 
  MessageSquare, Search, Filter, Plus, Trash2, Edit, 
  Clock, Tag, ChevronDown, X, AlertCircle, Crown 
} from 'lucide-react';
import { formatRelativeTime, truncateText } from '../utils/helpers';
import '../styles/Conversations.css';
import { CATEGORIES, SORT_OPTIONS, SORT_DIRECTIONS } from '../utils/constants';
import { useSubscription } from '../hooks/useSubscription';
import UpgradeModal from '../components/UpgradeModal';

const Conversations = () => {
  const { user } = useAuth();
  const { hasReachedLimit, getRemainingCount, getUsagePercentage, isFree, userLimits } = useSubscription();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('updatedDate');
  const [sortDir, setSortDir] = useState('DESC');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [totalConversations, setTotalConversations] = useState(0);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, [page, pageSize, sortBy, sortDir, selectedCategory, searchTerm]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        size: pageSize,
        sortBy,
        sortDir,
        userId: user.id,
        ...(selectedCategory && { category: selectedCategory }),
        ...(searchTerm && { search: searchTerm }),
      };

      const response = await conversationAPI.getAll(params);
      setConversations(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setTotalConversations(response.data.totalElements || response.data.content?.length || 0);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, event) => {
    // Prevent event bubbling to parent Link
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      try {
        console.log('Deleting conversation with ID:', id);
        const response = await conversationAPI.delete(id);
        console.log('Delete response:', response);
        
        // Show success message
        alert('Conversation deleted successfully!');
        
        // Refresh the list
        await fetchConversations();
      } catch (error) {
        console.error('Error deleting conversation:', error);
        console.error('Error details:', error.response?.data);
        
        // Show error message to user
        alert(`Failed to delete conversation: ${error.response?.data?.message || error.message || 'Unknown error'}`);
      }
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSortBy('updatedDate');
    setSortDir('DESC');
    setPage(0);
  };

  const canCreateConversation = !hasReachedLimit(totalConversations, 'maxConversations');
  const usagePercentage = getUsagePercentage(totalConversations, 'maxConversations');
  const remaining = getRemainingCount(totalConversations, 'maxConversations');

  const handleNewConversation = (e) => {
    if (!canCreateConversation) {
      e.preventDefault();
      setShowUpgradeModal(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Retention Policy Banner */}
      {isFree ? (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <AlertCircle className="h-5 w-5 mt-0.5 mr-3 text-blue-600" />
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900">Conversation Retention Policy</h3>
              <p className="text-sm text-blue-800 mt-1">
                Free users' conversations are automatically deleted after 30 days.{' '}
                <Link to="/profile?tab=subscription" className="font-semibold underline hover:text-blue-900">
                  Upgrade to Premium
                </Link>{' '}
                to keep conversations for 2 years.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start">
            <Crown className="h-5 w-5 mt-0.5 mr-3 text-green-600" />
            <div className="flex-1">
              <h3 className="font-semibold text-green-900">Premium Retention Policy</h3>
              <p className="text-sm text-green-800 mt-1">
                Your conversations are kept for 2 years. Enjoy extended access to your conversation history!
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Usage Warning Banner for FREE users */}
      {isFree && usagePercentage > 70 && (
        <div className={`rounded-lg p-4 border ${
          usagePercentage >= 100 
            ? 'bg-red-50 border-red-200' 
            : usagePercentage >= 90 
            ? 'bg-orange-50 border-orange-200'
            : 'bg-yellow-50 border-yellow-200'
        }`}>
          <div className="flex items-start">
            <AlertCircle className={`h-5 w-5 mt-0.5 mr-3 ${
              usagePercentage >= 100 
                ? 'text-red-600' 
                : usagePercentage >= 90 
                ? 'text-orange-600'
                : 'text-yellow-600'
            }`} />
            <div className="flex-1">
              <h3 className={`font-semibold ${
                usagePercentage >= 100 
                  ? 'text-red-900' 
                  : usagePercentage >= 90 
                  ? 'text-orange-900'
                  : 'text-yellow-900'
              }`}>
                {usagePercentage >= 100 
                  ? 'Conversation Limit Reached' 
                  : 'Approaching Conversation Limit'}
              </h3>
              <p className={`text-sm mt-1 ${
                usagePercentage >= 100 
                  ? 'text-red-800' 
                  : usagePercentage >= 90 
                  ? 'text-orange-800'
                  : 'text-yellow-800'
              }`}>
                {usagePercentage >= 100 
                  ? `You've reached your limit of ${userLimits.maxConversations} conversations.`
                  : `You have ${remaining} conversations remaining out of ${userLimits.maxConversations}.`}
              </p>
              <button
                onClick={() => setShowUpgradeModal(true)}
                className="mt-2 inline-flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                <Crown className="h-4 w-4 mr-1" />
                Upgrade to Premium for Unlimited Conversations
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Conversations</h1>
          <p className="text-gray-600 mt-1">
            Manage and organize your AI conversations
            <span className="ml-2 text-sm font-medium">
              {isFree ? (
                <span className="text-blue-600">
                  ({totalConversations}/{userLimits.maxConversations} used)
                </span>
              ) : (
                <span className="text-green-600">
                  ✨ Unlimited
                </span>
              )}
            </span>
          </p>
        </div>
        <Link
          to="/direct-chat"
          onClick={handleNewConversation}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors inline-flex items-center shadow-lg ${
            canCreateConversation
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Plus className="mr-2 h-5 w-5" />
          New Conversation
        </Link>
      </div>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        feature="unlimited conversations"
      />

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 inline-flex items-center font-medium"
          >
            <Filter className="mr-2 h-5 w-5" />
            Filters
            <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => { setSelectedCategory(e.target.value); setPage(0); }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Order</label>
              <select
                value={sortDir}
                onChange={(e) => setSortDir(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {SORT_DIRECTIONS.map((dir) => (
                  <option key={dir.value} value={dir.value}>{dir.label}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {(searchTerm || selectedCategory) && (
          <div className="mt-4 flex items-center space-x-2">
            <span className="text-sm text-gray-600">Active filters:</span>
            {searchTerm && (
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm inline-flex items-center">
                Search: {searchTerm}
                <X className="ml-2 h-4 w-4 cursor-pointer" onClick={() => setSearchTerm('')} />
              </span>
            )}
            {selectedCategory && (
              <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm inline-flex items-center">
                {selectedCategory}
                <X className="ml-2 h-4 w-4 cursor-pointer" onClick={() => setSelectedCategory('')} />
              </span>
            )}
            <button
              onClick={clearFilters}
              className="text-sm text-gray-600 hover:text-gray-900 underline"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Conversations List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : conversations.length > 0 ? (
        <div className="space-y-4">
          {conversations.map((conversation) => (
            <div
              key={conversation.id}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between">
                <Link to={`/conversations/${conversation.id}`} className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-blue-600">
                    {conversation.title}
                  </h3>
                  {conversation.context && (
                    <p className="text-gray-600 mb-3">{truncateText(conversation.context, 150)}</p>
                  )}
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      {formatRelativeTime(conversation.createdDate || conversation.updatedDate)}
                    </span>
                    <span className="flex items-center">
                      <MessageSquare className="h-4 w-4 mr-1" />
                      {conversation.totalMessages} messages
                    </span>
                    <span className="flex items-center">
                      <Tag className="h-4 w-4 mr-1" />
                      {conversation.category}
                    </span>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                      {conversation.aiModel}
                    </span>
                  </div>
                </Link>
                <div className="flex items-center space-x-2 ml-4">
                  <Link
                    to={`/chat/${conversation.id}`}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Continue conversation"
                  >
                    <Edit className="h-5 w-5" />
                  </Link>
                  <button
                    onClick={(e) => handleDelete(conversation.id, e)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete conversation"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No conversations found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || selectedCategory
              ? 'Try adjusting your filters'
              : 'Start your first conversation with AI'}
          </p>
          <Link
            to="/direct-chat"
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            <Plus className="mr-2 h-5 w-5" />
            New Conversation
          </Link>
        </div>
      )}

      {/* Pagination */}
      {!loading && conversations.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          pageSize={pageSize}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(0);
          }}
        />
      )}
    </div>
  );
};

export default Conversations;
