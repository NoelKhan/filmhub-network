'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Film, Mail, Lock, User, Eye, EyeOff, Camera, Clapperboard, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: '',
    agreeTerms: false
  });

  const roles = [
    { id: 'actor', label: 'Actor', icon: User, description: 'On-screen talent' },
    { id: 'director', label: 'Director', icon: Clapperboard, description: 'Visual storyteller' },
    { id: 'cinematographer', label: 'Cinematographer', icon: Camera, description: 'Camera & lighting' },
    { id: 'producer', label: 'Producer', icon: Lightbulb, description: 'Project management' },
    { id: 'writer', label: 'Writer', icon: Film, description: 'Screenwriter' },
    { id: 'crew', label: 'Crew', icon: User, description: 'Production team' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      setStep(2);
    } else {
      console.log('Register:', formData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <Film className="h-10 w-10 text-purple-400" />
            <span className="text-3xl font-bold text-white">FilmHub</span>
          </Link>
          <p className="text-gray-400 mt-2">Join the film industry network</p>
        </div>

        {/* Progress */}
        <div className="flex justify-center gap-2 mb-6">
          <div className={`w-16 h-1 rounded ${step >= 1 ? 'bg-purple-500' : 'bg-white/20'}`} />
          <div className={`w-16 h-1 rounded ${step >= 2 ? 'bg-purple-500' : 'bg-white/20'}`} />
        </div>

        {/* Register Form */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20">
          <h1 className="text-2xl font-bold text-white text-center mb-6">
            {step === 1 ? 'Create Account' : 'Select Your Role'}
          </h1>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {step === 1 ? (
              <>
                <div>
                  <label className="text-gray-300 text-sm block mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData(prev => ({ ...prev, fullName: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-gray-300 text-sm block mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
                      placeholder="your@email.com"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-gray-300 text-sm block mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
                      placeholder="••••••••"
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  <p className="text-gray-500 text-xs mt-1">Minimum 8 characters</p>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {roles.map(role => {
                  const Icon = role.icon;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, role: role.id }))}
                      className={`p-4 rounded-xl text-left transition-all ${
                        formData.role === role.id
                          ? 'bg-purple-500/30 border-2 border-purple-400'
                          : 'bg-white/5 border-2 border-transparent hover:bg-white/10'
                      }`}
                    >
                      <Icon className={`h-8 w-8 mb-2 ${formData.role === role.id ? 'text-purple-400' : 'text-gray-400'}`} />
                      <p className="text-white font-semibold">{role.label}</p>
                      <p className="text-gray-400 text-xs">{role.description}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {step === 2 && (
              <label className="flex items-start gap-2 text-gray-300 text-sm cursor-pointer mt-4">
                <input
                  type="checkbox"
                  checked={formData.agreeTerms}
                  onChange={(e) => setFormData(prev => ({ ...prev, agreeTerms: e.target.checked }))}
                  className="rounded border-gray-600 text-purple-500 focus:ring-purple-500 mt-1"
                  required
                />
                <span>
                  I agree to the{' '}
                  <Link href="/terms" className="text-purple-400 hover:underline">Terms of Service</Link>
                  {' '}and{' '}
                  <Link href="/privacy" className="text-purple-400 hover:underline">Privacy Policy</Link>
                </span>
              </label>
            )}

            <div className="flex gap-4">
              {step === 2 && (
                <Button 
                  type="button"
                  onClick={() => setStep(1)}
                  variant="outline"
                  className="flex-1 py-6 border-white/20 text-white hover:bg-white/10"
                >
                  Back
                </Button>
              )}
              <Button 
                type="submit" 
                className="flex-1 py-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white font-semibold rounded-lg"
                disabled={step === 2 && (!formData.role || !formData.agreeTerms)}
              >
                {step === 1 ? 'Continue' : 'Create Account'}
              </Button>
            </div>
          </form>

          <p className="text-center text-gray-400 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-purple-400 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
