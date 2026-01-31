'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, Film, Users, Briefcase, Camera, MapPin, Star, Filter, Grid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Professional {
  id: string;
  name: string;
  role: string;
  location: string;
  avatar: string;
  verified: boolean;
  rating: number;
  projects: number;
  skills: string[];
}

interface Project {
  id: string;
  title: string;
  type: string;
  status: string;
  location: string;
  budget: string;
  roles: string[];
}

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'people' | 'projects' | 'equipment'>('people');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const professionals: Professional[] = [
    { id: '1', name: 'Sarah Chen', role: 'Director', location: 'Los Angeles, CA', avatar: '👩‍🎬', verified: true, rating: 4.9, projects: 23, skills: ['Drama', 'Documentary', 'Indie'] },
    { id: '2', name: 'Marcus Johnson', role: 'Cinematographer', location: 'New York, NY', avatar: '📷', verified: true, rating: 4.8, projects: 45, skills: ['Commercial', 'Music Videos', 'Features'] },
    { id: '3', name: 'Priya Patel', role: 'Actor', location: 'Mumbai, India', avatar: '🎭', verified: true, rating: 4.7, projects: 31, skills: ['Drama', 'Comedy', 'Action'] },
    { id: '4', name: 'Jake Williams', role: 'Producer', location: 'London, UK', avatar: '🎬', verified: false, rating: 4.6, projects: 18, skills: ['Independent', 'Horror', 'Thriller'] },
    { id: '5', name: 'Emma Rodriguez', role: 'Editor', location: 'Toronto, Canada', avatar: '✂️', verified: true, rating: 4.9, projects: 67, skills: ['Documentary', 'Narrative', 'Music Videos'] },
    { id: '6', name: 'David Kim', role: 'Sound Designer', location: 'Seoul, Korea', avatar: '🎧', verified: false, rating: 4.5, projects: 29, skills: ['Feature Films', 'Animation', 'Games'] },
  ];

  const projects: Project[] = [
    { id: '1', title: 'The Last Light', type: 'Feature Film', status: 'Pre-production', location: 'Los Angeles', budget: '$500K-1M', roles: ['Director', 'DP', 'Actors'] },
    { id: '2', title: 'Urban Stories', type: 'Documentary', status: 'Casting', location: 'New York', budget: '$50K-100K', roles: ['Camera Op', 'Sound'] },
    { id: '3', title: 'Neon Dreams', type: 'Music Video', status: 'Active', location: 'Miami', budget: '$20K-50K', roles: ['Dancers', 'Gaffer'] },
    { id: '4', title: 'Silent Echoes', type: 'Short Film', status: 'Pre-production', location: 'London', budget: '$10K-20K', roles: ['Actors', 'PA'] },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <Film className="h-8 w-8 text-purple-400" />
              <span className="text-xl font-bold text-white">FilmHub</span>
            </Link>
            
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search people, projects, equipment..."
                  className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-full text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>

            <nav className="flex items-center gap-4">
              <Link href="/feed"><Button variant="ghost" className="text-gray-300">Feed</Button></Link>
              <Link href="/messages"><Button variant="ghost" className="text-gray-300">Messages</Button></Link>
              <Link href="/profile"><Button variant="ghost" className="text-gray-300">Profile</Button></Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex gap-2">
            {[
              { key: 'people', label: 'People', icon: Users },
              { key: 'projects', label: 'Projects', icon: Briefcase },
              { key: 'equipment', label: 'Equipment', icon: Camera },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as typeof activeTab)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                    activeTab === tab.key
                      ? 'bg-purple-500 text-white'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="border-white/20 text-gray-300">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            <div className="flex bg-white/5 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-purple-500 text-white' : 'text-gray-400'}`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-purple-500 text-white' : 'text-gray-400'}`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'people' && (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
            {professionals.map(person => (
              <div
                key={person.id}
                className={`bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-purple-500/50 transition-all ${
                  viewMode === 'list' ? 'flex items-center gap-6' : ''
                }`}
              >
                <div className={`${viewMode === 'grid' ? 'text-center' : ''}`}>
                  <div className={`${viewMode === 'grid' ? 'w-20 h-20 mx-auto' : 'w-16 h-16'} bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-3xl mb-4`}>
                    {person.avatar}
                  </div>
                  {viewMode === 'grid' && (
                    <>
                      <h3 className="text-white font-semibold text-lg flex items-center justify-center gap-1">
                        {person.name}
                        {person.verified && <span className="text-blue-400">✓</span>}
                      </h3>
                      <p className="text-purple-400">{person.role}</p>
                      <p className="text-gray-400 text-sm flex items-center justify-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" />
                        {person.location}
                      </p>
                    </>
                  )}
                </div>
                
                {viewMode === 'list' ? (
                  <div className="flex-1">
                    <h3 className="text-white font-semibold text-lg flex items-center gap-1">
                      {person.name}
                      {person.verified && <span className="text-blue-400">✓</span>}
                    </h3>
                    <p className="text-purple-400">{person.role}</p>
                    <p className="text-gray-400 text-sm flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {person.location}
                    </p>
                  </div>
                ) : null}

                <div className={`${viewMode === 'grid' ? 'mt-4' : ''} flex items-center ${viewMode === 'grid' ? 'justify-center' : ''} gap-4 text-sm`}>
                  <span className="text-yellow-400 flex items-center gap-1">
                    <Star className="h-4 w-4 fill-current" />
                    {person.rating}
                  </span>
                  <span className="text-gray-400">{person.projects} projects</span>
                </div>

                <div className={`${viewMode === 'grid' ? 'mt-4' : 'ml-auto'} flex flex-wrap gap-2 ${viewMode === 'grid' ? 'justify-center' : ''}`}>
                  {person.skills.slice(0, 3).map(skill => (
                    <span key={skill} className="px-2 py-1 bg-white/10 rounded-full text-xs text-gray-300">
                      {skill}
                    </span>
                  ))}
                </div>

                {viewMode === 'grid' && (
                  <Button className="w-full mt-4 bg-purple-500/20 text-purple-400 hover:bg-purple-500/30">
                    Connect
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map(project => (
              <div
                key={project.id}
                className="bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-purple-500/50 transition-all"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="px-2 py-1 bg-purple-500/20 rounded-full text-xs text-purple-400">
                      {project.type}
                    </span>
                    <h3 className="text-white font-semibold text-xl mt-2">{project.title}</h3>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    project.status === 'Casting' ? 'bg-green-500/20 text-green-400' :
                    project.status === 'Active' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {project.status}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {project.location}
                  </span>
                  <span>💰 {project.budget}</span>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {project.roles.map(role => (
                    <span key={role} className="px-3 py-1 bg-white/10 rounded-full text-sm text-gray-300">
                      {role}
                    </span>
                  ))}
                </div>

                <Button className="w-full bg-purple-500 hover:bg-purple-400">
                  View Project
                </Button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'equipment' && (
          <div className="text-center py-16">
            <Camera className="h-16 w-16 mx-auto text-gray-500 mb-4" />
            <h3 className="text-white text-xl font-semibold">Equipment Marketplace</h3>
            <p className="text-gray-400 mt-2">Browse cameras, lighting, and production gear for rent</p>
            <Button className="mt-4 bg-purple-500 hover:bg-purple-400">Coming Soon</Button>
          </div>
        )}
      </main>
    </div>
  );
}
