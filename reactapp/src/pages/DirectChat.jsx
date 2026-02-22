import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader, Home, LayoutDashboard, Moon, Sun, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../hooks/useSubscription';
import { conversationAPI, messageAPI } from '../services/api';
import axios from 'axios';

const DirectChat = () => {
  const { user, refreshUser } = useAuth();
  const { isFree, userLimits } = useSubscription();
  const location = useLocation();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [conversation, setConversation] = useState(null);
  const [messagesUsedToday, setMessagesUsedToday] = useState(0);
  const messagesEndRef = useRef(null);

  const RAW_BASE = process.env.REACT_APP_API_URL || process.env.REACT_APP_API_BASE || 'http://localhost:8080/';
  const CHAT_URL = RAW_BASE.endsWith('/') ? `${RAW_BASE}api/chat/send` : `${RAW_BASE}/api/chat/send`;

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(scrollToBottom, [messages]);

  // Fetch current message count from user data and refresh on mount
  useEffect(() => {
    const loadUserData = async () => {
      if (user && isFree) {
        // Refresh user data to get latest message count
        const freshUser = await refreshUser();
        if (freshUser) {
          setMessagesUsedToday(freshUser.messagesToday || 0);
          console.log('Loaded message count:', freshUser.messagesToday || 0);
        } else {
          setMessagesUsedToday(user.messagesToday || 0);
        }
      }
    };
    
    loadUserData();
  }, [isFree]); // Only run on mount or when tier changes

  // Load previous messages if coming from ConversationDetail
  useEffect(() => {
    if (location.state?.conversationId && location.state?.messages && location.state?.conversation) {
      const { conversationId, messages: prevMessages, conversation: prevConv } = location.state;
      
      // Set the conversation
      setConversation(prevConv);
      
      // Transform previous messages to DirectChat format
      const formattedMessages = [];
      prevMessages.forEach(msg => {
        // Add user message
        if (msg.content) {
          formattedMessages.push({
            type: 'user',
            content: msg.content,
            timestamp: msg.timestamp
          });
        }
        // Add AI response
        if (msg.aiResponse) {
          formattedMessages.push({
            type: 'ai',
            content: msg.aiResponse,
            timestamp: msg.timestamp
          });
        }
      });
      
      setMessages(formattedMessages);
      console.log('✓ Loaded', formattedMessages.length, 'previous messages from conversation', conversationId);
    }
  }, [location.state]);

  const callGeminiAPI = async (prompt) => {
    try {
      const response = await axios.post(
        CHAT_URL,
        { message: prompt },
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (response.data?.success) {
        return response.data.aiResponse;
      }

      throw new Error(response.data?.error || 'Failed to get AI response');
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw new Error(error.response?.data?.error || error.message);
    }
  };

  const createNewConversation = async (firstMessage) => {
    try {
      // Ensure title is not empty and has valid length
      const title = firstMessage.trim().substring(0, 50) || 'New Chat';
      
      const newConv = {
        user: { id: user.id },
        title: title,
        category: 'General',
        aiModel: 'Gemini-2.0-Flash',
        context: '',
        isPublic: false,
        isCollaborative: false,
        totalMessages: 0,
        totalTokens: 0
      };
      
      console.log('=== Creating Conversation ===');
      console.log('User ID:', user.id);
      console.log('User object:', user);
      console.log('Conversation data:', JSON.stringify(newConv, null, 2));
      
      const response = await conversationAPI.create(newConv);
      console.log('✓ Conversation created successfully:', response.data);
      setConversation(response.data);
      return response.data;
    } catch (error) {
      console.error('✗ Error creating conversation');
      console.error('Error message:', error.message);
      console.error('Error response DATA:', JSON.stringify(error.response?.data, null, 2));
      console.error('Error status:', error.response?.status);
      console.error('Full error:', error);
      
      // Show detailed error in chat
      const errorMsg = error.response?.data?.error || error.response?.data?.message || error.message || 'Unknown error';
      const errorType = error.response?.data?.type || 'Error';
      
      setMessages((prev) => [
        ...prev,
        { 
          type: 'error', 
          content: `⚠️ Could not save conversation\n${errorType}: ${errorMsg}`, 
          timestamp: new Date().toISOString() 
        },
      ]);
      
      // Alert with full error details for debugging
      alert(`ERROR DETAILS:\nType: ${errorType}\nMessage: ${errorMsg}\n\nCheck console for full details`);
      
      throw error;
    }
  };

  const saveMessageToDB = async (conversationId, userContent, aiContent) => {
    try {
      const userMsg = {
        conversation: { id: conversationId },
        user: { id: user.id },  // ✅ ADDED: User is required!
        content: userContent,
        messageType: 'USER',
        sender: 'USER',  // ✅ ADDED: Sender field
        aiResponse: aiContent,
        tokens: 0,
        responseTime: 0,
      };
      
      console.log('Saving message to DB:', userMsg);
      const response = await messageAPI.create(userMsg);
      console.log('✓ Message saved successfully');
      console.log(`Message counter: ${messagesUsedToday}/${userLimits.maxMessagesPerDay}`);
    } catch (error) {
      console.error('✗ Error saving message:', error);
      console.error('Error details:', error.response?.data);
      
      // Check if it's a message limit error
      if (error.response?.status === 403 && error.response?.data?.error === 'Daily message limit reached') {
        const current = error.response.data.current || messagesUsedToday;
        const limit = error.response.data.limit || userLimits.maxMessagesPerDay;
        
        // Roll back optimistic increment and sync with backend
        if (isFree) {
          setMessagesUsedToday(current);
        }
        
        setMessages((prev) => [
          ...prev,
          { 
            type: 'error', 
            content: `⚠️ ${error.response.data.message}\n\nYou've used ${current}/${limit} messages today.`, 
            timestamp: new Date().toISOString() 
          },
        ]);
        throw error; // Stop further processing
      }
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    // Check message limit for FREE users BEFORE sending
    if (isFree && messagesUsedToday >= userLimits.maxMessagesPerDay) {
      setMessages((prev) => [
        ...prev,
        { 
          type: 'error', 
          content: `⚠️ Daily message limit reached!\n\nYou've used all ${userLimits.maxMessagesPerDay} messages for today. Upgrade to Premium for unlimited messages!`, 
          timestamp: new Date().toISOString() 
        },
      ]);
      setInputMessage(''); // Clear input
      return; // Stop execution
    }

    const userMessage = inputMessage;
    setInputMessage('');
    
    // Optimistically increment counter for FREE users to prevent race conditions
    if (isFree) {
      setMessagesUsedToday(prev => prev + 1);
    }

    setMessages((prev) => [
      ...prev,
      { type: 'user', content: userMessage, timestamp: new Date().toISOString() },
    ]);

    setLoading(true);
    try {
      // Create conversation on first message if user is logged in
      let currentConv = conversation;
      if (!currentConv && user) {
        try {
          currentConv = await createNewConversation(userMessage);
        } catch (convError) {
          console.error('Failed to create conversation, continuing without saving:', convError);
          // Continue without saving - user can still chat
        }
      }

      const aiResponse = await callGeminiAPI(userMessage);
      setMessages((prev) => [
        ...prev,
        { type: 'ai', content: aiResponse, timestamp: new Date().toISOString() },
      ]);

      // Save to database if user is logged in and conversation was created
      if (user && currentConv) {
        try {
          await saveMessageToDB(currentConv.id, userMessage, aiResponse);
        } catch (saveError) {
          console.error('Failed to save message to database:', saveError);
          
          // Check if it's a limit error
          if (saveError.response?.status === 403 && saveError.response?.data?.error === 'Daily message limit reached') {
            // Roll back optimistic increment and sync with backend
            const current = saveError.response.data.current || messagesUsedToday;
            if (isFree) {
              setMessagesUsedToday(current);
            }
            
            // Show warning that message wasn't saved
            setMessages((prev) => [
              ...prev,
              { 
                type: 'error', 
                content: `⚠️ Message not saved: ${saveError.response.data.message}\n\nThe AI response was generated but not saved to your conversation history.`, 
                timestamp: new Date().toISOString() 
              },
            ]);
          }
        }
      }
    } catch (error) {
      console.error('Error in handleSendMessage:', error);
      setMessages((prev) => [
        ...prev,
        { type: 'error', content: `⚠️ ${error.message}`, timestamp: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`h-screen flex flex-col transition-colors duration-500 ${
        darkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'
      }`}
    >
      {/* Header */}
      <div
        className={`p-4 border-b shadow-sm flex items-center justify-between ${
          darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}
      >
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="font-semibold">
              {conversation ? conversation.title : 'Direct AI Chat'}
            </h2>
            <p className="text-sm opacity-70">
              {conversation ? `${conversation.aiModel} • Continuing conversation` : 'Powered by Google Gemini ✨'}
            </p>
            <p className="text-xs mt-1 font-medium">
              {isFree ? (
                <span className="text-blue-600 dark:text-blue-400">
                  📊 Messages today: {messagesUsedToday}/{userLimits.maxMessagesPerDay}
                </span>
              ) : (
                <span className="text-green-600 dark:text-green-400">
                  ✨ Unlimited messages
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-lg border transition ${
              darkMode
                ? 'bg-gray-700 hover:bg-gray-600 border-gray-600'
                : 'bg-gray-100 hover:bg-gray-200 border-gray-300'
            }`}
          >
            {darkMode ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-gray-700" />}
          </button>


          <Link
            to="/"
            className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition ${
              darkMode
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </Link>

          <Link
            to="/dashboard"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2 transition"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Message Limit Warning for FREE users */}
        {isFree && messagesUsedToday >= userLimits.maxMessagesPerDay * 0.75 && (
          <div className={`rounded-lg p-4 border ${
            messagesUsedToday >= userLimits.maxMessagesPerDay
              ? 'bg-red-50 border-red-300 dark:bg-red-900/20 dark:border-red-700'
              : messagesUsedToday >= userLimits.maxMessagesPerDay * 0.9
              ? 'bg-orange-50 border-orange-300 dark:bg-orange-900/20 dark:border-orange-700'
              : 'bg-yellow-50 border-yellow-300 dark:bg-yellow-900/20 dark:border-yellow-700'
          }`}>
            <div className="flex items-start space-x-3">
              <AlertCircle className={`h-5 w-5 mt-0.5 ${
                messagesUsedToday >= userLimits.maxMessagesPerDay
                  ? 'text-red-600 dark:text-red-400'
                  : messagesUsedToday >= userLimits.maxMessagesPerDay * 0.9
                  ? 'text-orange-600 dark:text-orange-400'
                  : 'text-yellow-600 dark:text-yellow-400'
              }`} />
              <div className="flex-1">
                <p className={`text-sm font-semibold ${
                  messagesUsedToday >= userLimits.maxMessagesPerDay
                    ? 'text-red-800 dark:text-red-300'
                    : messagesUsedToday >= userLimits.maxMessagesPerDay * 0.9
                    ? 'text-orange-800 dark:text-orange-300'
                    : 'text-yellow-800 dark:text-yellow-300'
                }`}>
                  {messagesUsedToday >= userLimits.maxMessagesPerDay
                    ? '⚠️ Daily message limit reached!'
                    : `⚠️ Approaching message limit (${messagesUsedToday}/${userLimits.maxMessagesPerDay})`}
                </p>
                <p className={`text-xs mt-1 ${
                  messagesUsedToday >= userLimits.maxMessagesPerDay
                    ? 'text-red-700 dark:text-red-400'
                    : 'text-gray-600 dark:text-gray-400'
                }`}>
                  {messagesUsedToday >= userLimits.maxMessagesPerDay
                    ? 'You\'ve used all 20 messages for today. Upgrade to Premium for unlimited messages!'
                    : `You have ${userLimits.maxMessagesPerDay - messagesUsedToday} messages remaining today.`}
                </p>
                {messagesUsedToday >= userLimits.maxMessagesPerDay * 0.9 && (
                  <Link
                    to="/profile?tab=subscription"
                    className="inline-block mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    👑 Upgrade to Premium →
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
        
        {messages.length === 0 && (
          <div className="text-center mt-20 opacity-70">
            <Sparkles className="h-16 w-16 mx-auto mb-4 text-gray-400 animate-pulse" />
            <p className="text-lg font-medium">Start a conversation</p>
            <p className="text-sm">Ask me anything! I'm powered by Gemini AI 🤖</p>
          </div>
        )}

        {messages.map((msg, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-2xl px-4 py-3 rounded-2xl shadow-sm border ${
                msg.type === 'user'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white border-blue-500'
                  : msg.type === 'error'
                  ? 'bg-red-100 text-red-900 border-red-300'
                  : darkMode
                  ? 'bg-gray-800 text-gray-100 border-gray-700'
                  : 'bg-white text-gray-900 border-gray-200'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
              <p
                className={`text-xs mt-1 ${
                  msg.type === 'user'
                    ? 'text-blue-100'
                    : msg.type === 'error'
                    ? 'text-red-600'
                    : darkMode
                    ? 'text-gray-400'
                    : 'text-gray-500'
                }`}
              >
                {new Date(msg.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </motion.div>
        ))}


        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div
              className={`px-4 py-3 rounded-2xl border flex items-center space-x-2 ${
                darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
              }`}
            >
              <Loader className="h-4 w-4 animate-spin text-blue-600" />
              <span className="text-gray-600">AI is thinking...</span>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div
        className={`p-4 border-t ${
          darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}
      >
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
          <div className="flex space-x-3">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={
                isFree && messagesUsedToday >= userLimits.maxMessagesPerDay
                  ? "Daily message limit reached. Upgrade to continue..."
                  : "Type your message..."
              }
              disabled={loading || (isFree && messagesUsedToday >= userLimits.maxMessagesPerDay)}
              className={`flex-1 px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 transition ${
                isFree && messagesUsedToday >= userLimits.maxMessagesPerDay
                  ? 'bg-gray-100 border-red-300 text-gray-500 cursor-not-allowed'
                  : darkMode
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            />
            <button
              type="submit"
              disabled={loading || !inputMessage.trim() || (isFree && messagesUsedToday >= userLimits.maxMessagesPerDay)}
              className={`px-6 py-3 rounded-lg flex items-center space-x-2 transition ${
                isFree && messagesUsedToday >= userLimits.maxMessagesPerDay
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400'
              }`}
            >
              <Send className="h-5 w-5" />
              <span>Send</span>
            </button>
          </div>
          <p className="text-xs opacity-60 mt-2 text-center">
            {isFree && messagesUsedToday >= userLimits.maxMessagesPerDay ? (
              <span className="text-red-600 font-semibold">
                ⚠️ Daily limit reached! Upgrade to Premium for unlimited messages.
              </span>
            ) : (
              '💡 Direct connection to Gemini AI — now with smooth animations!'
            )}
          </p>
        </form>
      </div>
    </div>
  );
};

export default DirectChat;
