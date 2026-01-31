'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Film, Search, Filter, MapPin, DollarSign, Clock, Briefcase, Star, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  posted: string;
  description: string;
  requirements: string[];
  featured: boolean;
}

export default function JobsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const categories = [
    { key: 'all', label: 'All Jobs' },
    { key: 'crew', label: 'Crew' },
    { key: 'cast', label: 'Cast' },
    { key: 'post', label: 'Post-Production' },
    { key: 'writing', label: 'Writing' },
  ];

  const jobs: Job[] = [
    {
      id: '1',
      title: 'Director of Photography',
      company: 'Paramount Pictures',
      location: 'Los Angeles, CA',
      type: 'Full-time',
      salary: '$150K - $200K',
      posted: '2 days ago',
      description: 'Seeking experienced DP for upcoming feature film. Must have narrative experience.',
      requirements: ['10+ years experience', 'Feature film credits', 'Own camera package preferred'],
      featured: true
    },
    {
      id: '2',
      title: 'Lead Actor (Male, 25-35)',
      company: 'Independent Film',
      location: 'New York, NY',
      type: 'Contract',
      salary: 'SAG Scale',
      posted: '1 day ago',
      description: 'Looking for lead actor for indie drama. Must be comfortable with emotional scenes.',
      requirements: ['SAG-AFTRA member', 'Demo reel required', 'Available Mar-May 2024'],
      featured: true
    },
    {
      id: '3',
      title: 'Video Editor',
      company: 'Netflix',
      location: 'Remote',
      type: 'Full-time',
      salary: '$80K - $120K',
      posted: '3 days ago',
      description: 'Join our post-production team editing documentary content.',
      requirements: ['Premiere Pro expert', 'Documentary experience', 'Strong storytelling skills'],
      featured: false
    },
    {
      id: '4',
      title: 'Production Assistant',
      company: 'Various Productions',
      location: 'Atlanta, GA',
      type: 'Freelance',
      salary: '$200-300/day',
      posted: '5 days ago',
      description: 'Multiple PA positions available for TV and film productions in Georgia.',
      requirements: ["Valid driver's license", 'Flexible schedule', 'Experience preferred'],
      featured: false
    },
    {
      id: '5',
      title: 'Screenwriter',
      company: 'Warner Bros',
      location: 'Los Angeles, CA',
      type: 'Contract',
      salary: 'WGA Scale',
      posted: '1 week ago',
      description: 'Seeking writers for horror/thriller genre content development.',
      requirements: ['WGA member', 'Produced credits', 'Horror genre experience'],
      featured: false
    },
    {
      id: '6',
      title: 'Gaffer',
      company: 'Commercial Production',
      location: 'Miami, FL',
      type: 'Freelance',
      salary: '$600/day',
      posted: '3 days ago',
      description: 'Experienced gaffer needed for high-end commercial shoots.',
      requirements: ['Own equipment', '5+ years experience', 'References required'],
      featured: false
    },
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
            <span className="text-gray-500">|</span>
            <span className="text-white font-semibold">Jobs & Casting</span>
            <div className="flex-1" />
            <Button className="bg-purple-500 hover:bg-purple-400">
              Post a Job
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Search & Filters */}
        <div className="bg-white/5 rounded-2xl p-6 mb-8 border border-white/10">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search jobs, roles, companies..."
                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
              />
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <select
                  className="appearance-none px-4 py-3 pr-10 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400 cursor-pointer"
                  defaultValue="anywhere"
                >
                  <option value="anywhere">📍 Anywhere</option>
                  <option value="la">Los Angeles</option>
                  <option value="ny">New York</option>
                  <option value="remote">Remote</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
              <Button variant="outline" className="border-white/20 text-white">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>

          {/* Categories */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {categories.map(cat => (
              <button
                key={cat.key}
                onClick={() => setFilterCategory(cat.key)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                  filterCategory === cat.key
                    ? 'bg-purple-500 text-white'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Jobs Grid */}
        <div className="grid gap-4">
          {jobs.map(job => (
            <div
              key={job.id}
              className={`bg-white/5 rounded-xl p-6 border transition-all hover:border-purple-500/50 ${
                job.featured ? 'border-purple-500/30 bg-purple-500/5' : 'border-white/10'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {job.featured && (
                      <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded text-xs flex items-center gap-1">
                        <Star className="h-3 w-3 fill-current" />
                        Featured
                      </span>
                    )}
                    <span className="px-2 py-0.5 bg-white/10 text-gray-400 rounded text-xs">
                      {job.type}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">{job.title}</h3>
                  <p className="text-purple-400">{job.company}</p>
                  <p className="text-gray-300 mt-2">{job.description}</p>
                  <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      {job.salary}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {job.posted}
                    </span>
                  </div>
                </div>
                <div className="flex md:flex-col gap-2">
                  <Button className="bg-purple-500 hover:bg-purple-400 flex-1 md:flex-initial">
                    Apply Now
                  </Button>
                  <Button variant="outline" className="border-white/20 text-white flex-1 md:flex-initial">
                    Save
                  </Button>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-gray-500 text-sm mb-2">Requirements:</p>
                <div className="flex flex-wrap gap-2">
                  {job.requirements.map((req, i) => (
                    <span key={i} className="px-2 py-1 bg-white/5 rounded text-sm text-gray-300">
                      {req}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-8">
          <Button variant="outline" className="border-white/20 text-white">
            Load More Jobs
          </Button>
        </div>
      </main>
    </div>
  );
}
