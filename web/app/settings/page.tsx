'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Film, User, Bell, Lock, CreditCard, Globe, Palette, Shield, LogOut, ChevronRight, Moon, Sun, Camera, Mail, Phone, MapPin, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('profile');
  const [theme, setTheme] = useState('dark');
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    messages: true,
    projectUpdates: true,
    jobAlerts: false,
    newsletter: false
  });

  const sections = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'account', label: 'Account', icon: Lock },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'privacy', label: 'Privacy & Safety', icon: Shield },
    { key: 'appearance', label: 'Appearance', icon: Palette },
    { key: 'billing', label: 'Billing', icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-white/10 px-4 py-3">
        <div className="container mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Film className="h-8 w-8 text-purple-400" />
            <span className="text-xl font-bold text-white">Settings</span>
          </Link>
          <Link href="/profile" className="text-purple-400 text-sm">Back to Profile</Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full md:w-64 flex-shrink-0">
            <nav className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
              {sections.map(section => {
                const Icon = section.icon;
                return (
                  <button
                    key={section.key}
                    onClick={() => setActiveSection(section.key)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all ${
                      activeSection === section.key
                        ? 'bg-purple-500/20 text-purple-400 border-l-2 border-purple-400'
                        : 'text-gray-400 hover:bg-white/5 border-l-2 border-transparent'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {section.label}
                  </button>
                );
              })}
              <button className="w-full flex items-center gap-3 px-4 py-3 text-left text-red-400 hover:bg-red-500/10 border-l-2 border-transparent">
                <LogOut className="h-5 w-5" />
                Log Out
              </button>
            </nav>
          </aside>

          {/* Content */}
          <div className="flex-1">
            {activeSection === 'profile' && (
              <div className="bg-white/5 rounded-xl border border-white/10 p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Profile Settings</h2>
                
                {/* Avatar */}
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
                  <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-4xl">
                    🎬
                  </div>
                  <div>
                    <Button variant="outline" className="border-white/20 text-white mb-2">
                      <Camera className="h-4 w-4 mr-2" />
                      Change Photo
                    </Button>
                    <p className="text-gray-500 text-sm">JPG, PNG or GIF. Max 2MB.</p>
                  </div>
                </div>

                {/* Form */}
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-gray-400 text-sm block mb-2">Full Name</label>
                      <input
                        type="text"
                        defaultValue="Alex Rivera"
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400"
                      />
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm block mb-2">Professional Title</label>
                      <input
                        type="text"
                        defaultValue="Cinematographer & Director"
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-400 text-sm block mb-2">Bio</label>
                    <textarea
                      rows={4}
                      defaultValue="Emmy-nominated cinematographer with 10+ years experience..."
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-gray-400 text-sm block mb-2 flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email
                      </label>
                      <input
                        type="email"
                        defaultValue="alex@filmhub.com"
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400"
                      />
                    </div>
                    <div>
                      <label className="text-gray-400 text-sm block mb-2 flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        Phone
                      </label>
                      <input
                        type="tel"
                        defaultValue="+1 (555) 123-4567"
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-400 text-sm block mb-2 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Location
                    </label>
                    <input
                      type="text"
                      defaultValue="Los Angeles, CA"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>

                  <div className="pt-4">
                    <Button className="bg-purple-500 hover:bg-purple-400">
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'notifications' && (
              <div className="bg-white/5 rounded-xl border border-white/10 p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Notification Preferences</h2>
                
                <div className="space-y-4">
                  {[
                    { key: 'email', label: 'Email Notifications', desc: 'Receive updates via email' },
                    { key: 'push', label: 'Push Notifications', desc: 'Browser and mobile notifications' },
                    { key: 'messages', label: 'Direct Messages', desc: 'Notify when someone messages you' },
                    { key: 'projectUpdates', label: 'Project Updates', desc: 'Updates from your projects' },
                    { key: 'jobAlerts', label: 'Job Alerts', desc: 'New jobs matching your profile' },
                    { key: 'newsletter', label: 'Newsletter', desc: 'Weekly industry updates' },
                  ].map(item => (
                    <div key={item.key} className="flex items-center justify-between py-3 border-b border-white/10 last:border-0">
                      <div>
                        <p className="text-white font-medium">{item.label}</p>
                        <p className="text-gray-500 text-sm">{item.desc}</p>
                      </div>
                      <button
                        onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof notifications] }))}
                        className={`w-12 h-6 rounded-full transition-all ${
                          notifications[item.key as keyof typeof notifications] ? 'bg-purple-500' : 'bg-white/20'
                        }`}
                      >
                        <span className={`block w-5 h-5 rounded-full bg-white transition-all ${
                          notifications[item.key as keyof typeof notifications] ? 'translate-x-6' : 'translate-x-0.5'
                        }`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'appearance' && (
              <div className="bg-white/5 rounded-xl border border-white/10 p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Appearance</h2>
                
                <div className="space-y-6">
                  <div>
                    <label className="text-gray-400 text-sm block mb-4">Theme</label>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { key: 'dark', label: 'Dark', icon: Moon },
                        { key: 'light', label: 'Light', icon: Sun },
                        { key: 'system', label: 'System', icon: Globe },
                      ].map(option => {
                        const Icon = option.icon;
                        return (
                          <button
                            key={option.key}
                            onClick={() => setTheme(option.key)}
                            className={`p-4 rounded-xl border-2 transition-all ${
                              theme === option.key
                                ? 'border-purple-400 bg-purple-500/20'
                                : 'border-white/10 hover:border-white/20'
                            }`}
                          >
                            <Icon className={`h-6 w-6 mx-auto mb-2 ${theme === option.key ? 'text-purple-400' : 'text-gray-400'}`} />
                            <p className={theme === option.key ? 'text-purple-400' : 'text-gray-400'}>{option.label}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'account' && (
              <div className="bg-white/5 rounded-xl border border-white/10 p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Account Settings</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-gray-400 text-sm block mb-2">Current Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm block mb-2">New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm block mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <Button className="bg-purple-500 hover:bg-purple-400">Update Password</Button>
                </div>

                <div className="mt-8 pt-6 border-t border-white/10">
                  <h3 className="text-red-400 font-semibold mb-4">Danger Zone</h3>
                  <Button variant="outline" className="border-red-500/50 text-red-400 hover:bg-red-500/10">
                    Delete Account
                  </Button>
                </div>
              </div>
            )}

            {activeSection === 'privacy' && (
              <div className="bg-white/5 rounded-xl border border-white/10 p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Privacy & Safety</h2>
                <p className="text-gray-400">Control who can see your profile and contact you.</p>
                {/* Add privacy settings here */}
              </div>
            )}

            {activeSection === 'billing' && (
              <div className="bg-white/5 rounded-xl border border-white/10 p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Billing & Subscription</h2>
                <p className="text-gray-400">Manage your subscription and payment methods.</p>
                {/* Add billing settings here */}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
