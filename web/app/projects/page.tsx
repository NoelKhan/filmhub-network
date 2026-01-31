'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Film, Search, Plus, MoreHorizontal, Calendar, Users, DollarSign, Clock, ChevronRight, Folder, CheckCircle, AlertCircle, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Project {
  id: string;
  title: string;
  type: string;
  status: 'planning' | 'pre-production' | 'production' | 'post-production' | 'completed';
  thumbnail: string;
  progress: number;
  team: number;
  budget: string;
  deadline: string;
  tasks: { total: number; completed: number };
}

export default function ProjectsPage() {
  const [activeFilter, setActiveFilter] = useState('all');

  const projects: Project[] = [
    {
      id: '1',
      title: 'The Last Light',
      type: 'Feature Film',
      status: 'post-production',
      thumbnail: '🎬',
      progress: 75,
      team: 24,
      budget: '$850K',
      deadline: 'Mar 15, 2024',
      tasks: { total: 156, completed: 117 }
    },
    {
      id: '2',
      title: 'Urban Stories',
      type: 'Documentary',
      status: 'production',
      thumbnail: '🎞️',
      progress: 45,
      team: 8,
      budget: '$75K',
      deadline: 'Apr 30, 2024',
      tasks: { total: 89, completed: 40 }
    },
    {
      id: '3',
      title: 'Brand X Summer Campaign',
      type: 'Commercial',
      status: 'pre-production',
      thumbnail: '📺',
      progress: 20,
      team: 12,
      budget: '$120K',
      deadline: 'May 1, 2024',
      tasks: { total: 45, completed: 9 }
    },
    {
      id: '4',
      title: 'Neon Dreams',
      type: 'Music Video',
      status: 'completed',
      thumbnail: '🎵',
      progress: 100,
      team: 15,
      budget: '$45K',
      deadline: 'Jan 20, 2024',
      tasks: { total: 67, completed: 67 }
    },
    {
      id: '5',
      title: 'Silent Echoes',
      type: 'Short Film',
      status: 'planning',
      thumbnail: '🎭',
      progress: 5,
      team: 3,
      budget: '$15K',
      deadline: 'Jun 15, 2024',
      tasks: { total: 23, completed: 1 }
    },
  ];

  const statusConfig = {
    planning: { label: 'Planning', color: 'bg-blue-500', textColor: 'text-blue-400' },
    'pre-production': { label: 'Pre-Production', color: 'bg-yellow-500', textColor: 'text-yellow-400' },
    production: { label: 'Production', color: 'bg-orange-500', textColor: 'text-orange-400' },
    'post-production': { label: 'Post-Production', color: 'bg-purple-500', textColor: 'text-purple-400' },
    completed: { label: 'Completed', color: 'bg-green-500', textColor: 'text-green-400' },
  };

  const filteredProjects = activeFilter === 'all' 
    ? projects 
    : projects.filter(p => p.status === activeFilter);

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
            <span className="text-white font-semibold">Projects</span>
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>
            <Button className="bg-purple-500 hover:bg-purple-400">
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <p className="text-gray-400 text-sm">Total Projects</p>
            <p className="text-2xl font-bold text-white">{projects.length}</p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <p className="text-gray-400 text-sm">In Progress</p>
            <p className="text-2xl font-bold text-orange-400">
              {projects.filter(p => ['production', 'post-production'].includes(p.status)).length}
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <p className="text-gray-400 text-sm">Completed</p>
            <p className="text-2xl font-bold text-green-400">
              {projects.filter(p => p.status === 'completed').length}
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <p className="text-gray-400 text-sm">Team Members</p>
            <p className="text-2xl font-bold text-purple-400">
              {projects.reduce((acc, p) => acc + p.team, 0)}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
              activeFilter === 'all'
                ? 'bg-purple-500 text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            All Projects
          </button>
          {Object.entries(statusConfig).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setActiveFilter(key)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all flex items-center gap-2 ${
                activeFilter === key
                  ? 'bg-purple-500 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${config.color}`} />
              {config.label}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid gap-4">
          {filteredProjects.map(project => {
            const status = statusConfig[project.status];
            return (
              <div
                key={project.id}
                className="bg-white/5 rounded-xl p-6 border border-white/10 hover:border-purple-500/50 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-xl flex items-center justify-center text-3xl">
                      {project.thumbnail}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 ${status.color}/20 ${status.textColor} rounded text-xs`}>
                          {status.label}
                        </span>
                        <span className="text-gray-500 text-sm">{project.type}</span>
                      </div>
                      <h3 className="text-xl font-semibold text-white group-hover:text-purple-400 transition-colors">
                        {project.title}
                      </h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {project.team} members
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          {project.budget}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {project.deadline}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-white font-semibold">{project.progress}%</p>
                      <p className="text-gray-500 text-sm">{project.tasks.completed}/{project.tasks.total} tasks</p>
                    </div>
                    <button className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg">
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${status.color} transition-all`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="text-center py-16">
            <Folder className="h-16 w-16 mx-auto text-gray-500 mb-4" />
            <h3 className="text-white text-xl font-semibold">No projects found</h3>
            <p className="text-gray-400 mt-2">Try adjusting your filter or create a new project</p>
            <Button className="mt-4 bg-purple-500 hover:bg-purple-400">
              <Plus className="h-4 w-4 mr-2" />
              Create Project
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
