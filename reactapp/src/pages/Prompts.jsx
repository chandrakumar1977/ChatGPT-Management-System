import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../hooks/useSubscription';
import { promptAPI, userAPI } from '../services/api';
import Pagination from '../components/Pagination';
import { 
  FileText, Plus, Search, Filter, Edit, Trash2, Copy, 
  TrendingUp, X, ChevronDown, Star, AlertCircle 
} from 'lucide-react';
import { formatRelativeTime, truncateText, copyToClipboard } from '../utils/helpers';
import { CATEGORIES, SORT_OPTIONS, SORT_DIRECTIONS } from '../utils/constants';
import '../styles/Prompts.css';

const Prompts = () => {
  const { user, updateUser } = useAuth();
  const { isFree, isPremium, userLimits } = useSubscription();
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showPublicOnly, setShowPublicOnly] = useState(false);
  const [sortBy, setSortBy] = useState('createdDate');
  const [sortDir, setSortDir] = useState('DESC');
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState(null);
  const promptsCreatedToday = user?.promptsCreatedToday || 0;
  const promptLimit = isFree ? 10 : isPremium ? 100 : -1;
  const canCreatePrompt = promptLimit === -1 || promptsCreatedToday < promptLimit;
  const [formData, setFormData] = useState({
    title: '',
    template: '',
    category: 'General',
    isPublic: false,
  });

  useEffect(() => {
    fetchPrompts();
  }, [page, pageSize, sortBy, sortDir, selectedCategory, searchTerm, showPublicOnly]);

  const fetchPrompts = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        size: pageSize,
        sortBy,
        sortDir,
        ...(showPublicOnly ? { publicOnly: true } : { userId: user.id }),
        ...(selectedCategory && { category: selectedCategory }),
        ...(searchTerm && { search: searchTerm }),
      };

      const response = await promptAPI.getAll(params);
      setPrompts(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setTotalElements(response.data.totalElements || 0);
    } catch (error) {
      console.error('Error fetching prompts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check prompt limit before creating
    if (!editingPrompt && promptLimit !== -1 && promptsCreatedToday >= promptLimit) {
      alert(`Daily prompt limit reached! You've created ${promptsCreatedToday}/${promptLimit} prompts today.`);
      return;
    }
    
    try {
      const promptData = {
        ...formData,
        user: { id: user.id },
      };

      if (editingPrompt) {
        await promptAPI.update(editingPrompt.id, promptData);
      } else {
        const response = await promptAPI.create(promptData);
        // Update user object with new count from backend
        if (response.data && user) {
          // Fetch updated user data to get new prompt count
          const userResponse = await userAPI.getById(user.id);
          if (userResponse.data) {
            // Update user in context with new prompt count
            updateUser({ ...user, promptsCreatedToday: userResponse.data.promptsCreatedToday });
          }
        }
      }

      setShowModal(false);
      resetForm();
      fetchPrompts();
    } catch (error) {
      console.error('Error saving prompt:', error);
      // Check if it's a limit error
      if (error.response?.status === 403 && error.response?.data?.error === 'Daily prompt creation limit reached') {
        alert(error.response.data.message);
      } else {
        alert('Error saving prompt: ' + (error.response?.data?.error || error.message));
      }
    }
  };

  const handleEdit = (prompt) => {
    setEditingPrompt(prompt);
    setFormData({
      title: prompt.title,
      template: prompt.template,
      category: prompt.category,
      isPublic: prompt.isPublic,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this prompt?')) {
      try {
        await promptAPI.delete(id);
        fetchPrompts();
      } catch (error) {
        console.error('Error deleting prompt:', error);
      }
    }
  };

  const handleCopy = async (template) => {
    const success = await copyToClipboard(template);
    if (success) {
      alert('Prompt copied to clipboard!');
    }
  };

  const handleUsePrompt = async (id) => {
    try {
      await promptAPI.incrementUsage(id);
      fetchPrompts();
    } catch (error) {
      console.error('Error incrementing usage:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      template: '',
      category: 'General',
      isPublic: false,
    });
    setEditingPrompt(null);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setShowPublicOnly(false);
    setPage(0);
  };

  return (
    <div className="space-y-6">
      {/* Prompt Limit Banner */}
      {promptLimit !== -1 && (
        <div className={`rounded-lg p-4 border ${
          promptsCreatedToday >= promptLimit
            ? 'bg-red-50 border-red-200'
            : promptsCreatedToday >= promptLimit * 0.8
            ? 'bg-orange-50 border-orange-200'
            : 'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-start">
            <AlertCircle className={`h-5 w-5 mt-0.5 mr-3 ${
              promptsCreatedToday >= promptLimit
                ? 'text-red-600'
                : promptsCreatedToday >= promptLimit * 0.8
                ? 'text-orange-600'
                : 'text-blue-600'
            }`} />
            <div className="flex-1">
              <h3 className={`font-semibold ${
                promptsCreatedToday >= promptLimit
                  ? 'text-red-900'
                  : promptsCreatedToday >= promptLimit * 0.8
                  ? 'text-orange-900'
                  : 'text-blue-900'
              }`}>
                {promptsCreatedToday >= promptLimit
                  ? '⚠️ Daily prompt limit reached!'
                  : `📝 Prompts created today: ${promptsCreatedToday}/${promptLimit}`}
              </h3>
              <p className={`text-sm mt-1 ${
                promptsCreatedToday >= promptLimit
                  ? 'text-red-800'
                  : 'text-gray-600'
              }`}>
                {promptsCreatedToday >= promptLimit
                  ? isFree
                    ? 'You\'ve created 10 prompts today. Upgrade to Premium for 100 prompts per day!'
                    : 'You\'ve reached your daily limit of 100 prompts.'
                  : `You have ${promptLimit - promptsCreatedToday} prompts remaining today.`}
              </p>
              {promptsCreatedToday >= promptLimit * 0.8 && isFree && (
                <Link
                  to="/profile?tab=subscription"
                  className="inline-block mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  👑 Upgrade to Premium →
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Prompt Library</h1>
          <p className="text-gray-600 mt-1">
            Create and manage reusable prompt templates
            {promptLimit !== -1 && (
              <span className="ml-2 text-sm font-semibold text-blue-600">
                ({promptsCreatedToday}/{promptLimit} today)
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          disabled={!canCreatePrompt}
          title={!canCreatePrompt ? `Daily limit reached (${promptsCreatedToday}/${promptLimit})` : ''}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors inline-flex items-center shadow-lg ${
            !canCreatePrompt
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          <Plus className="mr-2 h-5 w-5" />
          New Prompt
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search prompts..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(0); }}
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
          <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4">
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
                <option value="createdDate">Created Date</option>
                <option value="usageCount">Usage Count</option>
                <option value="effectivenessScore">Effectiveness</option>
                <option value="title">Title</option>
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Visibility</label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPublicOnly}
                  onChange={(e) => { setShowPublicOnly(e.target.checked); setPage(0); }}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Public prompts only</span>
              </label>
            </div>
          </div>
        )}

        {(searchTerm || selectedCategory || showPublicOnly) && (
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
            {showPublicOnly && (
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm inline-flex items-center">
                Public Only
                <X className="ml-2 h-4 w-4 cursor-pointer" onClick={() => setShowPublicOnly(false)} />
              </span>
            )}
            <button onClick={clearFilters} className="text-sm text-gray-600 hover:text-gray-900 underline">
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Prompts Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : prompts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {prompts.map((prompt) => (
            <div
              key={prompt.id}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900 flex-1">{prompt.title}</h3>
                {prompt.isPublic && (
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">Public</span>
                )}
              </div>
              <p className="text-gray-600 text-sm mb-4 line-clamp-3">{prompt.template}</p>
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span className="flex items-center">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  {prompt.usageCount} uses
                </span>
                <span className="px-2 py-1 bg-gray-100 rounded text-xs">{prompt.category}</span>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => { handleCopy(prompt.template); handleUsePrompt(prompt.id); }}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center justify-center"
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Use
                </button>
                {prompt.user?.id === user.id && (
                  <>
                    <button
                      onClick={() => handleEdit(prompt)}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(prompt.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <FileText className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No prompts found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || selectedCategory ? 'Try adjusting your filters' : 'Create your first prompt template'}
          </p>
          <button
            onClick={() => setShowModal(true)}
            disabled={!canCreatePrompt}
            title={!canCreatePrompt ? `Daily limit reached (${promptsCreatedToday}/${promptLimit})` : ''}
            className={`inline-flex items-center px-6 py-3 rounded-lg font-semibold ${
              !canCreatePrompt
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            <Plus className="mr-2 h-5 w-5" />
            New Prompt
          </button>
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 0 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
          pageSize={pageSize}
          onPageSizeChange={(size) => { setPageSize(size); setPage(0); }}
          totalElements={totalElements}
        />
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingPrompt ? 'Edit Prompt' : 'Create New Prompt'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter prompt title..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Template</label>
                <textarea
                  value={formData.template}
                  onChange={(e) => setFormData({ ...formData, template: e.target.value })}
                  required
                  rows={6}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your prompt template..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isPublic}
                      onChange={(e) => setFormData({ ...formData, isPublic: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">Make public</span>
                  </label>
                </div>
              </div>
              <div className="flex items-center space-x-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
                >
                  {editingPrompt ? 'Update Prompt' : 'Create Prompt'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowModal(false); resetForm(); }}
                  className="flex-1 bg-gray-200 text-gray-800 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Prompts;
