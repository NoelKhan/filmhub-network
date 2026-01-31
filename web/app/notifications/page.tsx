'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Film, Bell, Heart, MessageSquare, Users, Star, Calendar, Briefcase, Check, X, Trash2, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'project' | 'job';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  avatar: string;
  actionUrl?: string;
}

export default function NotificationsPage() {
  const [filter, setFilter] = useState('all');
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'like',
      title: 'Sarah Chen',
      message: 'liked your portfolio post "Behind the Scenes"',
      timestamp: '2 min ago',
      read: false,
      avatar: '👩‍🎬',
    },
    {
      id: '2',
      type: 'comment',
      title: 'Marcus Johnson',
      message: 'commented: "This lighting setup is incredible!"',
      timestamp: '15 min ago',
      read: false,
      avatar: '📷',
    },
    {
      id: '3',
      type: 'follow',
      title: 'Priya Patel',
      message: 'started following you',
      timestamp: '1 hour ago',
      read: false,
      avatar: '🎭',
    },
    {
      id: '4',
      type: 'project',
      title: 'The Last Light',
      message: "New task assigned: 'Color grading review'",
      timestamp: '2 hours ago',
      read: true,
      avatar: '🎬',
    },
    {
      id: '5',
      type: 'job',
      title: 'New Job Match',
      message: 'DP position at Paramount matches your profile',
      timestamp: '5 hours ago',
      read: true,
      avatar: '💼',
    },
    {
      id: '6',
      type: 'mention',
      title: 'Jake Williams',
      message: 'mentioned you in a post',
      timestamp: '1 day ago',
      read: true,
      avatar: '🎬',
    },
  ]);

  const typeConfig = {
    like: { icon: Heart, color: 'text-red-400', bgColor: 'bg-red-500/20' },
    comment: { icon: MessageSquare, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
    follow: { icon: Users, color: 'text-green-400', bgColor: 'bg-green-500/20' },
    mention: { icon: Star, color: 'text-yellow-400', bgColor: 'bg-yellow-500/20' },
    project: { icon: Calendar, color: 'text-purple-400', bgColor: 'bg-purple-500/20' },
    job: { icon: Briefcase, color: 'text-orange-400', bgColor: 'bg-orange-500/20' },
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : filter === 'unread' 
      ? notifications.filter(n => !n.read)
      : notifications.filter(n => n.type === filter);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-white/10 px-4 py-3">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Film className="h-8 w-8 text-purple-400" />
            <span className="text-xl font-bold text-white">Notifications</span>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-purple-500 text-white text-xs rounded-full">
                {unreadCount}
              </span>
            )}
          </Link>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-gray-400"
              onClick={markAllRead}
            >
              <Check className="h-4 w-4 mr-2" />
              Mark all read
            </Button>
            <Link href="/settings">
              <Button variant="ghost" size="sm" className="text-gray-400">
                <Settings className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'unread', label: 'Unread' },
            { key: 'like', label: 'Likes' },
            { key: 'comment', label: 'Comments' },
            { key: 'follow', label: 'Follows' },
            { key: 'project', label: 'Projects' },
            { key: 'job', label: 'Jobs' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                filter === f.key
                  ? 'bg-purple-500 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="space-y-2">
          {filteredNotifications.map(notification => {
            const config = typeConfig[notification.type];
            const Icon = config.icon;
            return (
              <div
                key={notification.id}
                className={`p-4 rounded-xl border transition-all group ${
                  notification.read 
                    ? 'bg-white/5 border-white/5' 
                    : 'bg-purple-500/5 border-purple-500/20'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xl">
                      {notification.avatar}
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full ${config.bgColor} flex items-center justify-center`}>
                      <Icon className={`h-3 w-3 ${config.color}`} />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-white">
                      <span className="font-semibold">{notification.title}</span>{' '}
                      <span className="text-gray-400">{notification.message}</span>
                    </p>
                    <p className="text-gray-500 text-sm mt-1">{notification.timestamp}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
                    {!notification.read && (
                      <button 
                        onClick={() => markAsRead(notification.id)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg"
                        title="Mark as read"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                    <button 
                      onClick={() => deleteNotification(notification.id)}
                      className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredNotifications.length === 0 && (
          <div className="text-center py-16">
            <Bell className="h-16 w-16 mx-auto text-gray-500 mb-4" />
            <h3 className="text-white text-xl font-semibold">No notifications</h3>
            <p className="text-gray-400 mt-2">
              {filter === 'unread' ? "You're all caught up!" : "Nothing to show here yet"}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
