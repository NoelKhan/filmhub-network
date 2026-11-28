'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Film,
  MapPin,
  Calendar,
  Star,
  Edit2,
  Settings,
  Share2,
  Camera,
  Video,
  Award,
  Users,
  Briefcase,
  ExternalLink,
  Mail,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<'portfolio' | 'credits' | 'reviews' | 'about'>('portfolio');

  const profile = {
    name: 'Alex Rivera',
    role: 'Cinematographer & Director',
    location: 'Los Angeles, CA',
    joined: 'Joined March 2022',
    avatar: '🎬',
    verified: true,
    bio: 'Emmy-nominated cinematographer with 10+ years experience in narrative filmmaking. Passionate about visual storytelling and pushing creative boundaries. Currently available for feature films and high-end commercial work.',
    stats: {
      projects: 47,
      connections: 1234,
      endorsements: 89,
    },
    skills: ['Cinematography', 'Directing', 'Color Grading', 'Lighting Design', 'Camera Operation', 'Post-Production'],
    equipment: ['ARRI Alexa Mini LF', 'RED Komodo', 'Sony FX6', 'DJI Ronin 4D'],
    portfolio: [
      { id: '1', title: 'The Last Light', type: 'Feature Film', year: '2023', thumbnail: '🎬' },
      { id: '2', title: 'Urban Dreams', type: 'Documentary', year: '2023', thumbnail: '🎞️' },
      { id: '3', title: 'Neon Nights', type: 'Music Video', year: '2022', thumbnail: '🎵' },
      { id: '4', title: 'Silent Echoes', type: 'Short Film', year: '2022', thumbnail: '🎭' },
      { id: '5', title: 'Brand X Campaign', type: 'Commercial', year: '2022', thumbnail: '📺' },
      { id: '6', title: 'Desert Storm', type: 'Feature Film', year: '2021', thumbnail: '🎬' },
    ],
    credits: [
      { title: 'The Last Light', role: 'Director of Photography', year: '2023', status: 'Post-Production' },
      { title: 'Urban Dreams', role: 'Cinematographer', year: '2023', status: 'Released' },
      { title: 'Neon Nights', role: 'Director', year: '2022', status: 'Released' },
      { title: 'Silent Echoes', role: 'DP & Colorist', year: '2022', status: 'Released' },
    ],
    reviews: [
      {
        author: 'Sarah Chen',
        role: 'Director',
        content: "Alex has an incredible eye for composition. Working together on 'The Last Light' was a dream.",
        rating: 5,
      },
      {
        author: 'Marcus Johnson',
        role: 'Producer',
        content: 'Professional, creative, and always prepared. Highly recommend for any project.',
        rating: 5,
      },
      {
        author: 'Priya Patel',
        role: 'Actor',
        content: 'Makes everyone on set feel comfortable. Great at creating the right atmosphere.',
        rating: 4,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-white/10 px-4 py-3">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Film className="h-8 w-8 text-purple-400" />
            <span className="text-xl font-bold text-white">FilmHub</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="border-white/20 text-white">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Link href="/settings">
              <Button variant="ghost" size="sm" className="text-gray-400">
                <Settings className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Cover & Profile */}
      <div className="relative">
        <div className="h-48 bg-gradient-to-r from-purple-900 via-pink-900 to-purple-900" />
        <div className="container mx-auto px-4 relative">
          <div className="absolute -top-16 flex items-end gap-6">
            <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-5xl border-4 border-slate-900">
              {profile.avatar}
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 pt-20 pb-12">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-2">
              {profile.name}
              {profile.verified && <span className="text-blue-400 text-xl">✓</span>}
            </h1>
            <p className="text-purple-400 text-lg">{profile.role}</p>
            <div className="flex items-center gap-4 mt-2 text-gray-400 text-sm">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {profile.location}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {profile.joined}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button className="bg-purple-500 hover:bg-purple-400">
              <Users className="h-4 w-4 mr-2" />
              Connect
            </Button>
            <Button variant="outline" className="border-white/20 text-white">
              <Mail className="h-4 w-4 mr-2" />
              Message
            </Button>
            <Button variant="outline" className="border-white/20 text-white">
              <Edit2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-white">{profile.stats.projects}</p>
            <p className="text-gray-400 text-sm">Projects</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-white">{profile.stats.connections.toLocaleString()}</p>
            <p className="text-gray-400 text-sm">Connections</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-white">{profile.stats.endorsements}</p>
            <p className="text-gray-400 text-sm">Endorsements</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {[
            { key: 'portfolio', label: 'Portfolio', icon: Camera },
            { key: 'credits', label: 'Credits', icon: Video },
            { key: 'reviews', label: 'Reviews', icon: Star },
            { key: 'about', label: 'About', icon: Briefcase },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                  activeTab === tab.key ? 'bg-purple-500 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {activeTab === 'portfolio' && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {profile.portfolio.map((item) => (
              <div
                key={item.id}
                className="aspect-video bg-white/5 rounded-xl flex items-center justify-center text-5xl hover:bg-white/10 cursor-pointer transition-all group relative overflow-hidden"
              >
                <span>{item.thumbnail}</span>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-all flex items-end p-4">
                  <div>
                    <p className="text-white font-semibold">{item.title}</p>
                    <p className="text-gray-400 text-sm">
                      {item.type} • {item.year}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <button className="aspect-video bg-white/5 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:bg-white/10 cursor-pointer transition-all border-2 border-dashed border-white/10">
              <Plus className="h-8 w-8 mb-2" />
              Add Work
            </button>
          </div>
        )}

        {activeTab === 'credits' && (
          <div className="space-y-4">
            {profile.credits.map((credit, index) => (
              <div key={index} className="bg-white/5 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <h3 className="text-white font-semibold">{credit.title}</h3>
                  <p className="text-purple-400">{credit.role}</p>
                  <p className="text-gray-400 text-sm">{credit.year}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs ${
                    credit.status === 'Released' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                  }`}
                >
                  {credit.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            {profile.reviews.map((review, index) => (
              <div key={index} className="bg-white/5 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-lg">
                      {review.author[0]}
                    </div>
                    <div>
                      <p className="text-white font-semibold">{review.author}</p>
                      <p className="text-gray-400 text-sm">{review.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-yellow-400">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="text-gray-300">&quot;{review.content}&quot;</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'about' && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="bg-white/5 rounded-xl p-6">
              <h3 className="text-white font-semibold mb-4">Bio</h3>
              <p className="text-gray-300">{profile.bio}</p>
            </div>
            <div className="bg-white/5 rounded-xl p-6">
              <h3 className="text-white font-semibold mb-4">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span key={skill} className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="bg-white/5 rounded-xl p-6 md:col-span-2">
              <h3 className="text-white font-semibold mb-4">Equipment</h3>
              <div className="flex flex-wrap gap-2">
                {profile.equipment.map((item) => (
                  <span key={item} className="px-3 py-1 bg-white/10 text-gray-300 rounded-full text-sm">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
