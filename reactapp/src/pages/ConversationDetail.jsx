import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { conversationAPI, messageAPI } from '../services/api';
import { 
  ArrowLeft, Edit, Trash2, Download, Share2, 
  Clock, MessageSquare, User, Bot, Lock 
} from 'lucide-react';
import { formatDate, downloadAsFile } from '../utils/helpers';
import '../styles/ConversationDetail.css';
import { useSubscription } from '../hooks/useSubscription';
import UpgradeModal from '../components/UpgradeModal';

const ConversationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canAccessFeature, isFree, isPremium } = useSubscription();
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [exportsToday, setExportsToday] = useState(0);
  const exportLimit = 5;

  useEffect(() => {
    fetchConversationDetail();
  }, [id]);

  const fetchConversationDetail = async () => {
    try {
      setLoading(true);
      const [convRes, messagesRes] = await Promise.all([
        conversationAPI.getById(id),
        messageAPI.getByConversation(id),
      ]);
      setConversation(convRes.data);
      setMessages(messagesRes.data);
    } catch (error) {
      console.error('Error fetching conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this conversation?')) {
      try {
        console.log('Deleting conversation with ID:', id);
        const response = await conversationAPI.delete(id);
        console.log('Delete response:', response);
        
        // Show success message
        alert('Conversation deleted successfully!');
        
        // Navigate back to conversations list
        navigate('/conversations');
      } catch (error) {
        console.error('Error deleting conversation:', error);
        console.error('Error details:', error.response?.data);
        
        // Show error message to user
        alert(`Failed to delete conversation: ${error.response?.data?.message || error.message || 'Unknown error'}`);
      }
    }
  };

  const handleExport = () => {
    // Check export limit for FREE users
    if (isFree && exportsToday >= exportLimit) {
      setShowUpgradeModal(true);
      return;
    }
    
    const content = messages.map(msg => 
      `[${msg.messageType}] ${formatDate(msg.timestamp)}\n${msg.content}\n${msg.aiResponse ? `Response: ${msg.aiResponse}\n` : ''}\n`
    ).join('\n---\n\n');
    
    downloadAsFile(content, `conversation-${conversation.title}.txt`);
    
    // Increment export counter for FREE users
    if (isFree) {
      setExportsToday(prev => prev + 1);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!conversation) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Conversation not found</h2>
        <Link to="/conversations" className="text-blue-600 hover:text-blue-700">
          ← Back to conversations
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/conversations"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{conversation.title}</h1>
            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
              <span className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {formatDate(conversation.createdDate)}
              </span>
              <span className="flex items-center">
                <MessageSquare className="h-4 w-4 mr-1" />
                {messages.length} messages
              </span>
              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                {conversation.aiModel}
              </span>
              <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                {conversation.category}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {isPremium ? (
            <button
              onClick={handleExport}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 inline-flex items-center"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          ) : isFree ? (
            <button
              onClick={handleExport}
              disabled={exportsToday >= exportLimit}
              className={`px-4 py-2 border rounded-lg inline-flex items-center ${
                exportsToday >= exportLimit
                  ? 'opacity-50 cursor-not-allowed border-gray-300 bg-gray-100'
                  : 'border-gray-300 hover:bg-gray-50'
              }`}
              title={exportsToday >= exportLimit ? 'Daily export limit reached' : `${exportLimit - exportsToday} exports remaining today`}
            >
              <Download className="h-4 w-4 mr-2" />
              Export ({exportsToday}/{exportLimit})
            </button>
          ) : (
            <button
              onClick={handleExport}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 inline-flex items-center"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
          )}
          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 inline-flex items-center">
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </button>
          <Link
            to="/direct-chat"
            state={{ conversationId: id, messages: messages, conversation: conversation }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center"
          >
            <Edit className="h-4 w-4 mr-2" />
            Continue
          </Link>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 inline-flex items-center"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </button>
        </div>
      </div>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        feature="export conversations"
      />

      {/* Context */}
      {conversation.context && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="font-semibold text-blue-900 mb-2">Conversation Context</h3>
          <p className="text-blue-800">{conversation.context}</p>
        </div>
      )}

      {/* Messages */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Messages</h2>
        <div className="space-y-6">
          {messages.length > 0 ? (
            messages.map((message) => (
              <div key={message.id} className="space-y-4">
                {/* User Message */}
                {message.messageType === 'USER' && (
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                      <User className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="bg-blue-50 rounded-lg p-4">
                        <p className="text-gray-900">{message.content}</p>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatDate(message.timestamp)}
                      </p>
                    </div>
                  </div>
                )}

                {/* AI Response */}
                {message.aiResponse && (
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center flex-shrink-0">
                      <Bot className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-gray-900 whitespace-pre-wrap">{message.aiResponse}</p>
                      </div>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                        <span>{formatDate(message.timestamp)}</span>
                        {message.tokens && <span>{message.tokens} tokens</span>}
                        {message.responseTime && <span>{message.responseTime}ms</span>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500">
              <MessageSquare className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No messages in this conversation yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConversationDetail;
