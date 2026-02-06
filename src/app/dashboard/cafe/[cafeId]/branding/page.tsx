'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface PageProps {
  params: Promise<{
    cafeId: string;
  }>;
}

const COLOR_PRESETS = [
  { name: 'Ocean', primary: '#0ea5e9', secondary: '#0284c7', accent: '#38bdf8' },
  { name: 'Forest', primary: '#22c55e', secondary: '#16a34a', accent: '#4ade80' },
  { name: 'Sunset', primary: '#f97316', secondary: '#ea580c', accent: '#fb923c' },
  { name: 'Berry', primary: '#a855f7', secondary: '#9333ea', accent: '#c084fc' },
  { name: 'Rose', primary: '#f43f5e', secondary: '#e11d48', accent: '#fb7185' },
  { name: 'Coffee', primary: '#78350f', secondary: '#451a03', accent: '#a16207' },
];

const FONT_OPTIONS = [
  { name: 'Modern', value: 'Inter', preview: 'Aa Bb Cc' },
  { name: 'Classic', value: 'Playfair Display', preview: 'Aa Bb Cc' },
  { name: 'Playful', value: 'Poppins', preview: 'Aa Bb Cc' },
  { name: 'Elegant', value: 'Cormorant Garamond', preview: 'Aa Bb Cc' },
];

export default function BrandingPage({ params: paramsPromise }: PageProps) {
  const params = use(paramsPromise);
  const [branding, setBranding] = useState({
    cafeName: 'My Awesome Cafe',
    tagline: 'Where great coffee meets great company',
    description: 'A cozy corner cafe serving artisanal coffee, fresh pastries, and delicious meals in a warm, welcoming atmosphere.',
    logo: '',
    coverImage: '',
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    accentColor: '#38bdf8',
    font: 'Inter',
    showPrices: true,
    showImages: true,
    enableOrdering: false,
    socialLinks: {
      instagram: '',
      facebook: '',
      twitter: '',
    },
  });
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'colors' | 'social' | 'settings'>('general');

  const handleSave = async () => {
    setSaving(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setSaving(false);
    alert('Branding settings saved!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href={`/dashboard/cafe/${params.cafeId}`} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <span className="text-2xl">🎨</span>
                  Branding & Customization
                </h1>
                <p className="text-gray-500 text-sm">Customize your cafe's appearance</p>
              </div>
            </div>
            <Button onClick={handleSave} isLoading={saving}>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Settings Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs */}
            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
              {[
                { id: 'general', label: 'General', icon: '📝' },
                { id: 'colors', label: 'Colors', icon: '🎨' },
                { id: 'social', label: 'Social', icon: '🔗' },
                { id: 'settings', label: 'Settings', icon: '⚙️' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                    activeTab === tab.id
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* General Tab */}
            {activeTab === 'general' && (
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>Update your cafe's basic details</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Cafe Name"
                    value={branding.cafeName}
                    onChange={(e) => setBranding({ ...branding, cafeName: e.target.value })}
                    placeholder="Enter your cafe name"
                  />
                  <Input
                    label="Tagline"
                    value={branding.tagline}
                    onChange={(e) => setBranding({ ...branding, tagline: e.target.value })}
                    placeholder="A short catchy tagline"
                    helperText="Displayed below your cafe name"
                  />
                  <Textarea
                    label="Description"
                    value={branding.description}
                    onChange={(e) => setBranding({ ...branding, description: e.target.value })}
                    placeholder="Tell customers about your cafe"
                    rows={4}
                    helperText="Appears on your public menu page"
                  />
                  
                  {/* Logo Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Logo</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer">
                      <svg className="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="text-gray-600">Click to upload logo</p>
                      <p className="text-sm text-gray-400">PNG, JPG up to 2MB</p>
                    </div>
                  </div>

                  {/* Cover Image Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors cursor-pointer">
                      <svg className="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="text-gray-600">Click to upload cover image</p>
                      <p className="text-sm text-gray-400">Recommended: 1920x600 pixels</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Colors Tab */}
            {activeTab === 'colors' && (
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle>Color Theme</CardTitle>
                  <CardDescription>Choose colors that match your brand</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Color Presets */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Quick Presets</label>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                      {COLOR_PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          onClick={() => setBranding({
                            ...branding,
                            primaryColor: preset.primary,
                            secondaryColor: preset.secondary,
                            accentColor: preset.accent,
                          })}
                          className={`p-3 rounded-lg border-2 transition-all ${
                            branding.primaryColor === preset.primary
                              ? 'border-gray-900 shadow-lg'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex gap-1 mb-2">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.primary }} />
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.secondary }} />
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: preset.accent }} />
                          </div>
                          <span className="text-xs text-gray-600">{preset.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Colors */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Primary</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={branding.primaryColor}
                          onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                          className="w-10 h-10 rounded cursor-pointer"
                        />
                        <Input
                          value={branding.primaryColor}
                          onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                          className="flex-1"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Secondary</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={branding.secondaryColor}
                          onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                          className="w-10 h-10 rounded cursor-pointer"
                        />
                        <Input
                          value={branding.secondaryColor}
                          onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
                          className="flex-1"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Accent</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={branding.accentColor}
                          onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                          className="w-10 h-10 rounded cursor-pointer"
                        />
                        <Input
                          value={branding.accentColor}
                          onChange={(e) => setBranding({ ...branding, accentColor: e.target.value })}
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Font Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Font Style</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {FONT_OPTIONS.map((font) => (
                        <button
                          key={font.value}
                          onClick={() => setBranding({ ...branding, font: font.value })}
                          className={`p-4 rounded-lg border-2 transition-all ${
                            branding.font === font.value
                              ? 'border-gray-900 bg-gray-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="text-2xl mb-1" style={{ fontFamily: font.value }}>
                            {font.preview}
                          </div>
                          <span className="text-sm text-gray-600">{font.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Social Tab */}
            {activeTab === 'social' && (
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle>Social Media Links</CardTitle>
                  <CardDescription>Connect your social profiles</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Instagram"
                    value={branding.socialLinks.instagram}
                    onChange={(e) => setBranding({
                      ...branding,
                      socialLinks: { ...branding.socialLinks, instagram: e.target.value }
                    })}
                    placeholder="@yourcafe"
                    icon={
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" />
                      </svg>
                    }
                  />
                  <Input
                    label="Facebook"
                    value={branding.socialLinks.facebook}
                    onChange={(e) => setBranding({
                      ...branding,
                      socialLinks: { ...branding.socialLinks, facebook: e.target.value }
                    })}
                    placeholder="facebook.com/yourcafe"
                    icon={
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                    }
                  />
                  <Input
                    label="Twitter / X"
                    value={branding.socialLinks.twitter}
                    onChange={(e) => setBranding({
                      ...branding,
                      socialLinks: { ...branding.socialLinks, twitter: e.target.value }
                    })}
                    placeholder="@yourcafe"
                    icon={
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                      </svg>
                    }
                  />
                </CardContent>
              </Card>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle>Display Settings</CardTitle>
                  <CardDescription>Configure how your menu appears to customers</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Show Prices</p>
                      <p className="text-sm text-gray-500">Display prices on your public menu</p>
                    </div>
                    <button
                      onClick={() => setBranding({ ...branding, showPrices: !branding.showPrices })}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        branding.showPrices ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                        branding.showPrices ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">Show Item Images</p>
                      <p className="text-sm text-gray-500">Display images for menu items</p>
                    </div>
                    <button
                      onClick={() => setBranding({ ...branding, showImages: !branding.showImages })}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        branding.showImages ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                        branding.showImages ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900">Enable Online Ordering</p>
                        <Badge variant="premium">Pro</Badge>
                      </div>
                      <p className="text-sm text-gray-500">Let customers place orders directly</p>
                    </div>
                    <button
                      onClick={() => setBranding({ ...branding, enableOrdering: !branding.enableOrdering })}
                      className={`w-12 h-6 rounded-full transition-colors ${
                        branding.enableOrdering ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                        branding.enableOrdering ? 'translate-x-6' : 'translate-x-0.5'
                      }`} />
                    </button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Preview Panel */}
          <div className="lg:col-span-1">
            <Card variant="elevated" className="sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span>👁️</span>
                  Live Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden">
                  {/* Mini Preview */}
                  <div 
                    className="h-24 relative"
                    style={{ backgroundColor: branding.primaryColor }}
                  >
                    <div className="absolute inset-0 bg-black/20" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center text-white">
                        <h3 className="font-bold" style={{ fontFamily: branding.font }}>
                          {branding.cafeName || 'Your Cafe'}
                        </h3>
                        <p className="text-xs opacity-90">{branding.tagline || 'Your tagline'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 bg-white">
                    <div className="space-y-2">
                      {/* Mini menu item preview */}
                      <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                        <div 
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: branding.accentColor }}
                        />
                        <div className="flex-1">
                          <div className="h-2 bg-gray-300 rounded w-20" />
                          <div className="h-2 bg-gray-200 rounded w-12 mt-1" />
                        </div>
                        <div 
                          className="text-xs font-bold"
                          style={{ color: branding.primaryColor }}
                        >
                          ₹799
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                        <div 
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: branding.secondaryColor }}
                        />
                        <div className="flex-1">
                          <div className="h-2 bg-gray-300 rounded w-24" />
                          <div className="h-2 bg-gray-200 rounded w-16 mt-1" />
                        </div>
                        <div 
                          className="text-xs font-bold"
                          style={{ color: branding.primaryColor }}
                        >
                          ₹999
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <Link 
                    href={`/cafe/${params.cafeId}`}
                    target="_blank"
                    className="block w-full text-center py-2 px-4 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
                  >
                    Open Full Preview →
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* QR Code Card */}
            <Card variant="bordered" className="mt-4">
              <CardContent className="p-4 text-center">
                <div className="w-32 h-32 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-3">
                  <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-600 mb-2">Your QR Code</p>
                <Button variant="outline" size="sm">
                  Download QR
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
