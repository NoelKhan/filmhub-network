'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Film,
  Search,
  Send,
  MoreVertical,
  Phone,
  Video,
  Info,
  Image as ImageIcon,
  Smile,
  Paperclip,
  ChevronLeft,
} from 'lucide-react';

interface Message {
  id: string;
  content: string;
  sender: 'me' | 'them';
  timestamp: string;
}

interface Conversation {
  id: string;
  name: string;
  role: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  online: boolean;
  messages: Message[];
}

export default function MessagesPage() {
  const [activeConversation, setActiveConversation] = useState<string | null>('1');
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: '1',
      name: 'Sarah Chen',
      role: 'Director',
      avatar: '👩‍🎬',
      lastMessage: 'Let me know when you can meet!',
      timestamp: '2m ago',
      unread: 2,
      online: true,
      messages: [
        {
          id: '1',
          content: 'Hey! I saw your cinematography reel, amazing work!',
          sender: 'them',
          timestamp: '10:30 AM',
        },
        { id: '2', content: 'Thanks so much! I really appreciate that.', sender: 'me', timestamp: '10:32 AM' },
        {
          id: '3',
          content: "I'm working on a new indie film and would love to collaborate",
          sender: 'them',
          timestamp: '10:33 AM',
        },
        { id: '4', content: "That sounds exciting! What's the project about?", sender: 'me', timestamp: '10:35 AM' },
        {
          id: '5',
          content: "It's a psychological thriller set in a small town. Very atmospheric.",
          sender: 'them',
          timestamp: '10:36 AM',
        },
        { id: '6', content: 'Let me know when you can meet!', sender: 'them', timestamp: '10:38 AM' },
      ],
    },
    {
      id: '2',
      name: 'Marcus Johnson',
      role: 'Cinematographer',
      avatar: '📷',
      lastMessage: 'The ARRI specs look great',
      timestamp: '1h ago',
      unread: 0,
      online: true,
      messages: [
        { id: '1', content: 'Have you worked with the Alexa Mini LF?', sender: 'me', timestamp: '9:15 AM' },
        { id: '2', content: "Yes! It's my go-to camera now", sender: 'them', timestamp: '9:20 AM' },
        { id: '3', content: 'The ARRI specs look great', sender: 'them', timestamp: '9:22 AM' },
      ],
    },
    {
      id: '3',
      name: 'Priya Patel',
      role: 'Actor',
      avatar: '🎭',
      lastMessage: 'Thanks for the audition opportunity!',
      timestamp: '3h ago',
      unread: 0,
      online: false,
      messages: [],
    },
    {
      id: '4',
      name: 'Urban Stories (Group)',
      role: 'Documentary Team',
      avatar: '🎬',
      lastMessage: 'Jake: Location scout tomorrow at 9am',
      timestamp: '5h ago',
      unread: 5,
      online: false,
      messages: [],
    },
  ]);

  const activeChat = conversations.find((c) => c.id === activeConversation);

  const sendMessage = () => {
    if (!newMessage.trim() || !activeConversation) return;

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id === activeConversation) {
          return {
            ...conv,
            messages: [
              ...conv.messages,
              {
                id: Date.now().toString(),
                content: newMessage,
                sender: 'me',
                timestamp: 'Just now',
              },
            ],
            lastMessage: newMessage,
            timestamp: 'Just now',
          };
        }
        return conv;
      })
    );
    setNewMessage('');
  };

  return (
    <div className="h-screen bg-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-lg border-b border-white/10 px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Film className="h-8 w-8 text-purple-400" />
            <span className="text-xl font-bold text-white">Messages</span>
          </Link>
          <Link href="/feed" className="text-purple-400 text-sm">
            Back to Feed
          </Link>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Conversations List */}
        <div
          className={`w-full md:w-80 border-r border-white/10 flex flex-col ${activeConversation ? 'hidden md:flex' : 'flex'}`}
        >
          {/* Search */}
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages"
                className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 text-sm focus:outline-none focus:border-purple-400"
              />
            </div>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setActiveConversation(conv.id)}
                className={`w-full p-4 flex items-center gap-3 hover:bg-white/5 transition-all text-left ${
                  activeConversation === conv.id ? 'bg-white/5' : ''
                }`}
              >
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xl">
                    {conv.avatar}
                  </div>
                  {conv.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <p className="text-white font-semibold truncate">{conv.name}</p>
                    <span className="text-gray-500 text-xs">{conv.timestamp}</span>
                  </div>
                  <p className="text-gray-400 text-sm truncate">{conv.lastMessage}</p>
                </div>
                {conv.unread > 0 && (
                  <span className="w-5 h-5 bg-purple-500 rounded-full text-xs text-white flex items-center justify-center">
                    {conv.unread}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        {activeChat ? (
          <div className={`flex-1 flex flex-col ${!activeConversation ? 'hidden md:flex' : 'flex'}`}>
            {/* Chat Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveConversation(null)}
                  className="md:hidden p-2 text-gray-400 hover:text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  {activeChat.avatar}
                </div>
                <div>
                  <p className="text-white font-semibold">{activeChat.name}</p>
                  <p className="text-gray-400 text-sm">{activeChat.online ? '🟢 Online' : 'Offline'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg">
                  <Phone className="h-5 w-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg">
                  <Video className="h-5 w-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg">
                  <Info className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeChat.messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[70%] ${
                      msg.sender === 'me' ? 'bg-purple-500 text-white' : 'bg-white/10 text-white'
                    } rounded-2xl px-4 py-2`}
                  >
                    <p>{msg.content}</p>
                    <p className={`text-xs mt-1 ${msg.sender === 'me' ? 'text-purple-200' : 'text-gray-400'}`}>
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-400 hover:text-white">
                  <Paperclip className="h-5 w-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-white">
                  <ImageIcon className="h-5 w-5" />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                />
                <button className="p-2 text-gray-400 hover:text-white">
                  <Smile className="h-5 w-5" />
                </button>
                <button onClick={sendMessage} className="p-2 bg-purple-500 text-white rounded-full hover:bg-purple-400">
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 hidden md:flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <Film className="h-10 w-10 text-gray-500" />
              </div>
              <p className="text-gray-400">Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
