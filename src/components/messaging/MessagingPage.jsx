import React, { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../context/store';
import { messagingService, userService } from '../../services/services';
import { toast } from 'react-toastify';
import GroupChatModal from './GroupChatModal';

const MessagingPage = () => {
  const { user } = useAuthStore();
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat._id);
    }
  }, [selectedChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchChats = async () => {
    try {
      const res = await messagingService.getConversations();
      setChats(res.data.chats || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching chats:', error);
      setLoading(false);
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      const res = await messagingService.getMessages(chatId);
      setMessages(res.data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat) return;

    try {
      const res = await messagingService.sendMessage(selectedChat._id, newMessage);
      setMessages([...messages, res.data.data || res.data]);
      setNewMessage('');
      fetchChats(); // Update last message in list
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getChatName = (chat) => {
    if (chat.type === 'direct') {
      const otherParticipant = chat.participants.find(p => p.user._id !== user._id);
      return otherParticipant ? `${otherParticipant.user.firstName} ${otherParticipant.user.lastName}` : 'Chat';
    }
    return chat.name;
  };

  const handleNewDirectChat = async () => {
    try {
      const res = await userService.getAllUsers();
      setAvailableUsers(res.data.users.filter(u => u._id !== user._id));
      setShowUserModal(true);
    } catch (error) {
      toast.error('Failed to load users');
    }
  };

  const startDirectChat = async (userId) => {
    try {
      const res = await messagingService.createConversation(userId);
      const chat = res.data.chat;
      // Check if chat already exists in list
      if (!chats.find(c => c._id === chat._id)) {
        setChats([chat, ...chats]);
      }
      setSelectedChat(chat);
      setShowUserModal(false);
    } catch (error) {
      toast.error('Failed to start chat');
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] bg-gray-100">
      {/* Chat List */}
      <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Messages</h2>
          <div className="flex gap-2">
            <button onClick={handleNewDirectChat} className="text-primary hover:bg-blue-100 p-1 rounded" title="New Direct Message">
              👤+
            </button>
            <button onClick={() => setShowGroupModal(true)} className="text-primary hover:bg-blue-100 p-1 rounded" title="New Group Chat">
              👥+
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-gray-500">Loading...</div>
          ) : chats.length === 0 ? (
            <div className="p-4 text-center text-gray-500">No conversations yet</div>
          ) : (
            chats.map(chat => (
              <div
                key={chat._id}
                onClick={() => setSelectedChat(chat)}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition ${
                  selectedChat?._id === chat._id ? 'bg-blue-50 border-l-4 border-l-primary' : ''
                }`}
              >
                <div className="flex justify-between items-baseline">
                  <h3 className="font-semibold text-gray-800 truncate">{getChatName(chat)}</h3>
                  {chat.unreadCount > 0 && (
                    <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 truncate mt-1">
                  {chat.lastMessage?.content || 'No messages yet'}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {selectedChat ? (
          <>
            {/* Header */}
            <div className="p-4 bg-white border-b border-gray-200 flex justify-between items-center shadow-sm">
              <div>
                <h2 className="text-lg font-bold text-gray-800">{getChatName(selectedChat)}</h2>
                <p className="text-xs text-gray-500 capitalize">{selectedChat.type} Chat</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, idx) => {
                const isMe = msg.sender._id === user._id;
                return (
                  <div key={msg._id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-lg p-3 shadow-sm ${
                      isMe ? 'bg-primary text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'
                    }`}>
                      {!isMe && (
                        <p className="text-xs font-bold mb-1 text-gray-500">
                          {msg.sender.firstName} {msg.sender.lastName}
                        </p>
                      )}
                      <p className="text-sm">{msg.content}</p>
                      <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-blue-100' : 'text-gray-400'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-gray-200">
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-primary text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Send
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400 flex-col">
            <div className="text-6xl mb-4">💬</div>
            <p className="text-lg">Select a conversation to start messaging</p>
          </div>
        )}
      </div>

      {/* Group Chat Modal */}
      {showGroupModal && (
        <GroupChatModal 
          onClose={() => setShowGroupModal(false)}
          onCreated={(chat) => {
            setChats([chat, ...chats]);
            setSelectedChat(chat);
            setShowGroupModal(false);
          }}
        />
      )}

      {/* User Selection Modal for Direct Chat */}
      {showUserModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded shadow-lg w-full max-w-md p-4 max-h-[80vh] flex flex-col">
            <h3 className="text-lg font-semibold mb-4">Start New Conversation</h3>
            <div className="flex-1 overflow-y-auto space-y-2">
              {availableUsers.map(u => (
                <div key={u._id} onClick={() => startDirectChat(u._id)} className="p-3 hover:bg-gray-100 cursor-pointer rounded flex items-center gap-3 border-b border-gray-50">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold">{u.firstName[0]}</div>
                  <div>{u.firstName} {u.lastName}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setShowUserModal(false)} className="mt-4 w-full py-2 border rounded text-gray-600 hover:bg-gray-50">Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagingPage;