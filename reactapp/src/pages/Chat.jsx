import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../hooks/useSubscription';
import { conversationAPI, messageAPI, aiModelAPI } from '../services/api';
import { Send, Sparkles, Save, Settings, Loader } from 'lucide-react';
import { CATEGORIES } from '../utils/constants';
import '../styles/Chat.css';

const Chat = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { isFree } = useSubscription();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiModels, setAiModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('GPT-3.5');
  const [showSettings, setShowSettings] = useState(!id);
  const [conversationTitle, setConversationTitle] = useState('');
  const [conversationCategory, setConversationCategory] = useState('General');

  useEffect(() => {
    fetchAIModels();
    if (id) {
      loadConversation();
    }
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchAIModels = async () => {
    try {
      const response = await aiModelAPI.getActive();
      setAiModels(response.data);
    } catch (error) {
      console.error('Error fetching AI models:', error);
    }
  };

  const loadConversation = async () => {
    try {
      const [convRes, messagesRes] = await Promise.all([
        conversationAPI.getById(id),
        messageAPI.getByConversation(id),
      ]);
      setConversation(convRes.data);
      setMessages(messagesRes.data);
      setConversationTitle(convRes.data.title);
      setConversationCategory(convRes.data.category);
      setSelectedModel(convRes.data.aiModel);
    } catch (error) {
      console.error('Error loading conversation:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const createNewConversation = async () => {
    try {
      console.log('Creating conversation for user:', user);
      const newConv = {
        user: { id: user.id },
        title: conversationTitle || 'New Conversation',
        category: conversationCategory,
        aiModel: selectedModel,
        context: '',
      };
      console.log('Sending conversation data:', newConv);
      const response = await conversationAPI.create(newConv);
      console.log('Conversation created:', response.data);
      setConversation(response.data);
      setShowSettings(false);
      return response.data;
    } catch (error) {
      console.error('Error creating conversation:', error);
      console.error('Error response:', error.response?.data);
      alert('Failed to create conversation: ' + (error.response?.data || error.message));
      throw error;
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    let currentConv = conversation;
    if (!currentConv) {
      currentConv = await createNewConversation();
    }

    const userMessage = inputMessage;
    setInputMessage('');
    setLoading(true);

    // Add user message to UI immediately
    const tempUserMsg = {
      id: Date.now(),
      content: userMessage,
      messageType: 'USER',
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      // Send message to backend and get AI response
      const response = await messageAPI.sendChat({
        conversationId: currentConv.id,
        message: userMessage,
        userId: user.id
      });

      if (response.data.success) {
        // Remove temp message and add both user and AI messages
        setMessages(prev => [
          ...prev.filter(m => m.id !== tempUserMsg.id),
          response.data.userMessage,
          response.data.aiMessage
        ]);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message: ' + (error.response?.data?.error || error.message));
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConversation = async () => {
    if (conversation) {
      try {
        await conversationAPI.update(conversation.id, {
          ...conversation,
          title: conversationTitle,
          category: conversationCategory,
          aiModel: selectedModel,
        });
        alert('Conversation updated successfully!');
      } catch (error) {
        console.error('Error updating conversation:', error);
      }
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">
              {conversation ? conversationTitle : 'New Conversation'}
            </h2>
            <p className="text-sm text-gray-600">AI Model: {selectedModel}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Settings className="h-5 w-5 text-gray-600" />
          </button>
          {conversation && (
            <button
              onClick={handleSaveConversation}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center"
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </button>
          )}
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-blue-50 border-b border-blue-200 p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conversation Title
              </label>
              <input
                type="text"
                value={conversationTitle}
                onChange={(e) => setConversationTitle(e.target.value)}
                placeholder="Enter title..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={conversationCategory}
                onChange={(e) => setConversationCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                AI Model
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="GPT-3.5">GPT-3.5</option>
                {!isFree && <option value="GPT-4">GPT-4</option>}
                <option value="Claude">Claude</option>
                {aiModels.map((model) => (
                  <option key={model.id} value={model.modelName}>
                    {model.modelName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <Sparkles className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Start a conversation
              </h3>
              <p className="text-gray-600">
                Type your message below to begin chatting with AI
              </p>
            </div>
          ) : (
            messages.map((message, index) => (
              <div key={message.id || index}>
                {/* User Message */}
                {message.messageType === 'USER' && (
                  <div className="flex justify-end">
                    <div className="bg-blue-600 text-white rounded-2xl rounded-tr-sm px-6 py-3 max-w-2xl">
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                )}

                {/* AI Response */}
                {message.aiResponse && (
                  <div className="flex justify-start mt-4">
                    <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-6 py-3 max-w-2xl">
                      <p className="whitespace-pre-wrap text-gray-900">{message.aiResponse}</p>
                      {message.tokens && (
                        <div className="mt-2 text-xs text-gray-500">
                          {message.tokens} tokens • {message.responseTime}ms
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-6 py-3">
                <Loader className="h-5 w-5 animate-spin text-blue-600" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                placeholder="Type your message... (Shift+Enter for new line)"
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !inputMessage.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors inline-flex items-center"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Chat;
