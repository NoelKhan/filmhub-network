'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Film, Search, Filter, MapPin, Star, Camera, Package, Truck, Calendar, ChevronDown, Grid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Equipment {
  id: string;
  name: string;
  category: string;
  owner: string;
  location: string;
  pricePerDay: number;
  rating: number;
  reviews: number;
  image: string;
  available: boolean;
  features: string[];
}

export default function MarketplacePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = [
    { key: 'all', label: 'All Equipment', icon: '📦' },
    { key: 'cameras', label: 'Cameras', icon: '📷' },
    { key: 'lenses', label: 'Lenses', icon: '🔍' },
    { key: 'lighting', label: 'Lighting', icon: '💡' },
    { key: 'audio', label: 'Audio', icon: '🎤' },
    { key: 'grip', label: 'Grip & Support', icon: '🎬' },
    { key: 'drones', label: 'Drones', icon: '🚁' },
  ];

  const equipment: Equipment[] = [
    {
      id: '1',
      name: 'ARRI Alexa Mini LF',
      category: 'cameras',
      owner: 'CineGear LA',
      location: 'Los Angeles, CA',
      pricePerDay: 1500,
      rating: 4.9,
      reviews: 47,
      image: '📷',
      available: true,
      features: ['4.5K Large Format', 'Internal ND', 'LPL Mount']
    },
    {
      id: '2',
      name: 'RED Komodo 6K',
      category: 'cameras',
      owner: 'FilmTools NYC',
      location: 'New York, NY',
      pricePerDay: 450,
      rating: 4.8,
      reviews: 89,
      image: '📷',
      available: true,
      features: ['6K Resolution', 'Global Shutter', 'Compact Design']
    },
    {
      id: '3',
      name: 'Zeiss Supreme Prime Set',
      category: 'lenses',
      owner: 'LensHub',
      location: 'Los Angeles, CA',
      pricePerDay: 800,
      rating: 5.0,
      reviews: 23,
      image: '🔍',
      available: false,
      features: ['6-Lens Set', 'T1.5 Aperture', 'PL Mount']
    },
    {
      id: '4',
      name: 'ARRI SkyPanel S60-C',
      category: 'lighting',
      owner: 'Grip & Light Co',
      location: 'Atlanta, GA',
      pricePerDay: 200,
      rating: 4.7,
      reviews: 156,
      image: '💡',
      available: true,
      features: ['Full RGB+W', 'DMX Control', 'High CRI']
    },
    {
      id: '5',
      name: 'Sennheiser MKH 416',
      category: 'audio',
      owner: 'SoundStage Pro',
      location: 'Los Angeles, CA',
      pricePerDay: 75,
      rating: 4.9,
      reviews: 234,
      image: '🎤',
      available: true,
      features: ['Shotgun Mic', 'Low Noise', 'Industry Standard']
    },
    {
      id: '6',
      name: 'DJI Ronin 2',
      category: 'grip',
      owner: 'StabilizerRentals',
      location: 'Miami, FL',
      pricePerDay: 350,
      rating: 4.6,
      reviews: 67,
      image: '🎬',
      available: true,
      features: ['30lb Payload', 'GPS Ready', 'Remote Follow']
    },
    {
      id: '7',
      name: 'DJI Inspire 3',
      category: 'drones',
      owner: 'AerialCine',
      location: 'Los Angeles, CA',
      pricePerDay: 1200,
      rating: 4.8,
      reviews: 12,
      image: '🚁',
      available: true,
      features: ['8K Full Frame', 'O3 Pro', 'Waypoint Flight']
    },
    {
      id: '8',
      name: 'Aputure 600d Pro',
      category: 'lighting',
      owner: 'LightWorks',
      location: 'Vancouver, BC',
      pricePerDay: 150,
      rating: 4.9,
      reviews: 89,
      image: '💡',
      available: true,
      features: ['600W Output', 'Bowens Mount', 'Sidus Control']
    },
  ];

  const filteredEquipment = activeCategory === 'all' 
    ? equipment 
    : equipment.filter(item => item.category === activeCategory);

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
            <span className="text-white font-semibold">Marketplace</span>
            <div className="flex-1" />
            <Button className="bg-purple-500 hover:bg-purple-400">
              <Package className="h-4 w-4 mr-2" />
              List Equipment
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Hero Banner */}
        <div className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 rounded-2xl p-8 mb-8 border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-2">Equipment Marketplace</h1>
          <p className="text-gray-300 mb-6">Rent professional film & video equipment from verified vendors</p>
          
          {/* Search */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cameras, lenses, lighting..."
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400"
              />
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <select className="appearance-none px-4 py-3 pr-10 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none cursor-pointer">
                  <option value="">📍 Location</option>
                  <option value="la">Los Angeles</option>
                  <option value="ny">New York</option>
                  <option value="atlanta">Atlanta</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
              <div className="relative">
                <select className="appearance-none px-4 py-3 pr-10 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none cursor-pointer">
                  <option value="">📅 Dates</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                activeCategory === cat.key
                  ? 'bg-purple-500 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-400">
            <span className="text-white font-semibold">{filteredEquipment.length}</span> items found
          </p>
          <div className="flex items-center gap-2">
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

        {/* Equipment Grid/List */}
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6' : 'space-y-4'}>
          {filteredEquipment.map(item => (
            <div
              key={item.id}
              className={`bg-white/5 rounded-xl border border-white/10 hover:border-purple-500/50 transition-all overflow-hidden ${
                viewMode === 'list' ? 'flex' : ''
              }`}
            >
              {/* Image */}
              <div className={`bg-gradient-to-br from-purple-900/30 to-pink-900/30 flex items-center justify-center ${
                viewMode === 'grid' ? 'aspect-square' : 'w-48 h-36'
              }`}>
                <span className="text-6xl">{item.image}</span>
              </div>

              {/* Content */}
              <div className={`p-4 ${viewMode === 'list' ? 'flex-1 flex flex-col justify-between' : ''}`}>
                <div>
                  {!item.available && (
                    <span className="inline-block px-2 py-0.5 bg-red-500/20 text-red-400 rounded text-xs mb-2">
                      Unavailable
                    </span>
                  )}
                  <h3 className="text-white font-semibold">{item.name}</h3>
                  <p className="text-gray-400 text-sm">{item.owner}</p>
                  <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                    <MapPin className="h-3 w-3" />
                    {item.location}
                  </p>
                </div>

                <div className={viewMode === 'list' ? 'flex items-center justify-between mt-2' : 'mt-4'}>
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-400 flex items-center gap-1 text-sm">
                      <Star className="h-4 w-4 fill-current" />
                      {item.rating}
                    </span>
                    <span className="text-gray-500 text-sm">({item.reviews})</span>
                  </div>
                  <p className="text-white font-bold">
                    ${item.pricePerDay}<span className="text-gray-400 font-normal text-sm">/day</span>
                  </p>
                </div>

                {viewMode === 'grid' && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {item.features.map((f, i) => (
                      <span key={i} className="px-2 py-0.5 bg-white/5 rounded text-xs text-gray-400">
                        {f}
                      </span>
                    ))}
                  </div>
                )}

                <Button 
                  className={`${viewMode === 'grid' ? 'w-full mt-4' : ''} bg-purple-500 hover:bg-purple-400`}
                  disabled={!item.available}
                >
                  {item.available ? 'Rent Now' : 'Unavailable'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
