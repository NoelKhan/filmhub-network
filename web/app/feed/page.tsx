'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Film,
  Home,
  Search,
  Bell,
  MessageCircle,
  Plus,
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  MoreHorizontal,
  Image as ImageIcon,
  Video,
  FileText,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Post {
  id: string;
  author: {
    name: string;
    role: string;
    avatar: string;
    verified: boolean;
  };
  content: string;
  media?: {
    type: 'image' | 'video';
    url: string;
  };
  likes: number;
  comments: number;
  shares: number;
  timestamp: string;
  liked: boolean;
  bookmarked: boolean;
}

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([
    {
      id: '1',
      author: { name: 'Sarah Chen', role: 'Director', avatar: '👩‍🎬', verified: true },
      content:
        "Just wrapped principal photography on 'The Last Light'! 🎬 Couldn't have done it without this incredible team. Special thanks to our DP @marcus_johnson for those stunning night shots. #FilmMaking #IndieFilm",
      media: { type: 'image', url: '/film-set.jpg' },
      likes: 234,
      comments: 45,
      shares: 12,
      timestamp: '2h ago',
      liked: false,
      bookmarked: false,
    },
    {
      id: '2',
      author: { name: 'Marcus Johnson', role: 'Cinematographer', avatar: '📷', verified: true },
      content:
        'Behind the scenes of our latest shoot. Working with the ARRI Alexa Mini LF has been a game changer. The dynamic range is incredible for low-light situations. 🎥\n\nWho else is shooting with this beauty?',
      likes: 567,
      comments: 89,
      shares: 34,
      timestamp: '4h ago',
      liked: true,
      bookmarked: true,
    },
    {
      id: '3',
      author: { name: 'FilmHub Network', role: 'Official', avatar: '🎬', verified: true },
      content:
        '🚀 NEW FEATURE ALERT!\n\nIntroducing Project Boards - manage your film projects with our new collaboration tools. Create shooting schedules, manage crew, and track budgets all in one place.\n\nTry it now: filmhub.com/projects',
      likes: 1234,
      comments: 156,
      shares: 89,
      timestamp: '6h ago',
      liked: false,
      bookmarked: false,
    },
  ]);

  const [newPost, setNewPost] = useState('');

  const toggleLike = (id: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 } : post
      )
    );
  };

  const toggleBookmark = (id: string) => {
    setPosts((prev) => prev.map((post) => (post.id === id ? { ...post, bookmarked: !post.bookmarked } : post)));
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-white/10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Film className="h-8 w-8 text-purple-400" />
              <span className="text-xl font-bold text-white hidden md:inline">FilmHub</span>
            </Link>

            <nav className="flex items-center gap-1">
              <Link href="/feed" className="p-3 text-purple-400 bg-purple-500/10 rounded-xl">
                <Home className="h-6 w-6" />
              </Link>
              <Link href="/explore" className="p-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl">
                <Search className="h-6 w-6" />
              </Link>
              <Link href="/messages" className="p-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl">
                <MessageCircle className="h-6 w-6" />
              </Link>
              <button className="p-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl relative">
                <Bell className="h-6 w-6" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
              </button>
            </nav>

            <Link href="/profile">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-lg">
                😊
              </div>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        {/* Create Post */}
        <div className="bg-white/5 rounded-2xl p-4 mb-6 border border-white/10">
          <div className="flex gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xl flex-shrink-0">
              😊
            </div>
            <div className="flex-1">
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Share what you're working on..."
                className="w-full bg-transparent text-white placeholder-gray-500 resize-none focus:outline-none"
                rows={3}
              />
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
                <div className="flex gap-2">
                  <button className="p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg">
                    <ImageIcon className="h-5 w-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg">
                    <Video className="h-5 w-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg">
                    <FileText className="h-5 w-5" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg">
                    <Users className="h-5 w-5" />
                  </button>
                </div>
                <Button className="bg-purple-500 hover:bg-purple-400" disabled={!newPost.trim()}>
                  Post
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Posts */}
        <div className="space-y-6">
          {posts.map((post) => (
            <article key={post.id} className="bg-white/5 rounded-2xl p-4 border border-white/10">
              {/* Post Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xl">
                    {post.author.avatar}
                  </div>
                  <div>
                    <p className="text-white font-semibold flex items-center gap-1">
                      {post.author.name}
                      {post.author.verified && <span className="text-blue-400 text-sm">✓</span>}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {post.author.role} • {post.timestamp}
                    </p>
                  </div>
                </div>
                <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg">
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>

              {/* Post Content */}
              <div className="mb-4">
                <p className="text-white whitespace-pre-line">{post.content}</p>
              </div>

              {/* Post Media */}
              {post.media && (
                <div className="mb-4 rounded-xl overflow-hidden bg-white/5 aspect-video flex items-center justify-center">
                  <span className="text-4xl">🎬</span>
                </div>
              )}

              {/* Post Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-white/10">
                <button
                  onClick={() => toggleLike(post.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    post.liked ? 'text-red-400 bg-red-500/10' : 'text-gray-400 hover:bg-white/5'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${post.liked ? 'fill-current' : ''}`} />
                  <span>{post.likes}</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:bg-white/5 rounded-lg">
                  <MessageSquare className="h-5 w-5" />
                  <span>{post.comments}</span>
                </button>
                <button className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:bg-white/5 rounded-lg">
                  <Share2 className="h-5 w-5" />
                  <span>{post.shares}</span>
                </button>
                <button
                  onClick={() => toggleBookmark(post.id)}
                  className={`p-2 rounded-lg transition-all ${
                    post.bookmarked ? 'text-purple-400 bg-purple-500/10' : 'text-gray-400 hover:bg-white/5'
                  }`}
                >
                  <Bookmark className={`h-5 w-5 ${post.bookmarked ? 'fill-current' : ''}`} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* FAB */}
      <button className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg hover:shadow-purple-500/50 transition-all">
        <Plus className="h-6 w-6 text-white" />
      </button>
    </div>
  );
}
