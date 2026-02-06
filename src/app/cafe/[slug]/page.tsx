'use client';

import { useState, useEffect, use } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { MenuItemSkeleton } from '@/components/ui/skeleton';

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isVegetarian: boolean;
  isVegan: boolean;
  isSpicy: boolean;
  isFeatured: boolean;
  isTrending: boolean;
  isSpecial: boolean;
  popularity: number;
}

interface MenuCategory {
  id: string;
  name: string;
  items: MenuItem[];
}

interface Promotion {
  id: string;
  title: string;
  description?: string;
  discountType: string;
  discountValue: number;
}

interface Cafe {
  id: string;
  name: string;
  slug: string;
  description?: string;
  heroImageUrl?: string;
  logoUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  contactPhone?: string;
  menuCategories: MenuCategory[];
  promotions: Promotion[];
  averageRating: number;
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function CafeMenu({ params: paramsPromise }: PageProps) {
  const params = use(paramsPromise);
  const [cafe, setCafe] = useState<Cafe | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    vegetarian: false,
    vegan: false,
    spicy: false,
    featured: false,
    trending: false,
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetch(`/api/public/cafe/${params.slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCafe(data.data);
          if (data.data.menuCategories.length > 0) {
            setSelectedCategory(data.data.menuCategories[0].id);
          }
        }
      })
      .catch((error) => console.error('Error fetching cafe:', error))
      .finally(() => setLoading(false));
  }, [params.slug]);

  // Track page view
  useEffect(() => {
    if (cafe) {
      fetch('/api/public/track-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cafeId: cafe.id,
          activityType: 'VIEW',
        }),
      }).catch(() => {});
    }
  }, [cafe]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="h-72 bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse" />
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid md:grid-cols-4 gap-6">
            <div className="md:col-span-1 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 rounded-lg animate-pulse" />
              ))}
            </div>
            <div className="md:col-span-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <MenuItemSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!cafe) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center animate-scaleIn">
          <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-6xl">🔍</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Cafe Not Found</h1>
          <p className="text-gray-600 max-w-md mx-auto">
            The cafe you&apos;re looking for doesn&apos;t exist or may have been removed.
          </p>
        </div>
      </div>
    );
  }

  const getVisibleItems = () => {
    let items: MenuItem[] = [];
    
    if (selectedCategory === 'all') {
      items = cafe.menuCategories.flatMap((c) => c.items);
    } else {
      const category = cafe.menuCategories.find((c) => c.id === selectedCategory);
      items = category?.items || [];
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query)
      );
    }

    return items.filter((item) => {
      if (filters.vegetarian && !item.isVegetarian) return false;
      if (filters.vegan && !item.isVegan) return false;
      if (filters.spicy && !item.isSpicy) return false;
      if (filters.featured && !item.isFeatured) return false;
      if (filters.trending && !item.isTrending) return false;
      return true;
    });
  };

  const featuredItems = cafe.menuCategories
    .flatMap((c) => c.items)
    .filter((item) => item.isFeatured || item.isTrending)
    .slice(0, 3);

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;

  return (
    <div 
      className="min-h-screen"
      style={{
        background: `linear-gradient(135deg, ${cafe.primaryColor}08 0%, ${cafe.secondaryColor}08 100%)`,
      }}
    >
      {/* Hero Section */}
      <div
        className="relative h-80 md:h-96 overflow-hidden"
        style={{ backgroundColor: cafe.primaryColor }}
      >
        {cafe.heroImageUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('${cafe.heroImageUrl}')` }}
          />
        )}
        <div 
          className="absolute inset-0"
          style={{
            background: `linear-gradient(135deg, ${cafe.primaryColor}E6 0%, ${cafe.secondaryColor}99 100%)`,
          }}
        />
        
        <div className="relative h-full flex flex-col items-center justify-center text-white text-center px-4">
          {cafe.logoUrl ? (
            <img 
              src={cafe.logoUrl} 
              alt={cafe.name}
              className="w-20 h-20 rounded-full border-4 border-white/30 shadow-xl mb-4 object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-4xl mb-4">
              ☕
            </div>
          )}
          
          <h1 className="text-4xl md:text-5xl font-bold mb-3 drop-shadow-lg animate-slideUp">
            {cafe.name}
          </h1>
          
          {cafe.description && (
            <p className="text-lg md:text-xl opacity-90 max-w-2xl mb-4 animate-slideUp" style={{animationDelay: '0.1s'}}>
              {cafe.description}
            </p>
          )}
          
          <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full animate-slideUp" style={{animationDelay: '0.2s'}}>
            <div className="flex text-yellow-300">
              {'★'.repeat(Math.round(cafe.averageRating))}
              {'☆'.repeat(5 - Math.round(cafe.averageRating))}
            </div>
            <span className="font-medium">{cafe.averageRating.toFixed(1)}</span>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white" fillOpacity="0.1"/>
          </svg>
        </div>
      </div>

      {/* Promotions Banner */}
      {cafe.promotions && cafe.promotions.length > 0 && (
        <div className="bg-gradient-to-r from-amber-400 to-orange-400 py-3 px-4">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-3 text-amber-900">
            <span className="text-xl">🎉</span>
            <span className="font-medium">
              {cafe.promotions[0].title} - {cafe.promotions[0].discountValue}
              {cafe.promotions[0].discountType === 'PERCENTAGE' ? '%' : '₹'} OFF!
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Featured Items */}
        {featuredItems.length > 0 && (
          <div className="mb-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <span className="text-2xl">⭐</span>
              Featured & Trending
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {featuredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="group bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer hover-lift"
                >
                  <div className="relative h-48">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    ) : (
                      <div 
                        className="w-full h-full flex items-center justify-center text-6xl"
                        style={{ backgroundColor: `${cafe.primaryColor}20` }}
                      >
                        🍽️
                      </div>
                    )}
                    {item.isTrending && (
                      <div className="absolute top-3 right-3">
                        <Badge variant="error" className="animate-pulse">🔥 Trending</Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-lg text-gray-900 mb-1">{item.name}</h3>
                    <p className="text-2xl font-bold" style={{ color: cafe.primaryColor }}>
                      ₹{item.price.toFixed(0)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-4 mb-8 sticky top-0 z-40">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search menu items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-red-500/20 transition-all"
              />
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span 
                  className="w-6 h-6 rounded-full text-white text-sm flex items-center justify-center"
                  style={{ backgroundColor: cafe.primaryColor }}
                >
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-3 animate-slideDown">
              {[
                { key: 'vegetarian', label: '🥬 Vegetarian' },
                { key: 'vegan', label: '🌱 Vegan' },
                { key: 'spicy', label: '🌶️ Spicy' },
                { key: 'featured', label: '⭐ Featured' },
                { key: 'trending', label: '🔥 Trending' },
              ].map((filter) => (
                <button
                  key={filter.key}
                  onClick={() => setFilters({ ...filters, [filter.key]: !filters[filter.key as keyof typeof filters] })}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    filters[filter.key as keyof typeof filters]
                      ? 'text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  style={{
                    backgroundColor: filters[filter.key as keyof typeof filters] ? cafe.primaryColor : undefined,
                  }}
                >
                  {filter.label}
                </button>
              ))}
              {activeFiltersCount > 0 && (
                <button
                  onClick={() => setFilters({ vegetarian: false, vegan: false, spicy: false, featured: false, trending: false })}
                  className="px-4 py-2 rounded-full text-sm font-medium text-gray-500 hover:text-gray-700"
                >
                  Clear all
                </button>
              )}
            </div>
          )}
        </div>

        {/* Categories and Menu */}
        <div className="grid md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-4 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4 px-2">Categories</h3>
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all ${
                    selectedCategory === 'all'
                      ? 'text-white shadow-md'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                  style={{
                    backgroundColor: selectedCategory === 'all' ? cafe.primaryColor : undefined,
                  }}
                >
                  All Items
                </button>
                {cafe.menuCategories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-all flex items-center justify-between ${
                      selectedCategory === category.id
                        ? 'text-white shadow-md'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                    style={{
                      backgroundColor: selectedCategory === category.id ? cafe.primaryColor : undefined,
                    }}
                  >
                    <span>{category.name}</span>
                    <span className={`text-sm ${selectedCategory === category.id ? 'text-white/70' : 'text-gray-400'}`}>
                      {category.items.length}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            {getVisibleItems().length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
                <span className="text-6xl mb-4 block">🔍</span>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No items found</h3>
                <p className="text-gray-600">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-animation">
                {getVisibleItems().map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className="group bg-white rounded-2xl shadow-lg overflow-hidden cursor-pointer hover-lift"
                  >
                    <div className="relative h-48 overflow-hidden">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div 
                          className="w-full h-full flex items-center justify-center text-5xl"
                          style={{ backgroundColor: `${cafe.primaryColor}15` }}
                        >
                          🍽️
                        </div>
                      )}
                      
                      <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                        {item.isVegetarian && (
                          <span className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm shadow-md">🥬</span>
                        )}
                        {item.isVegan && (
                          <span className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white text-sm shadow-md">🌱</span>
                        )}
                        {item.isSpicy && (
                          <span className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white text-sm shadow-md">🌶️</span>
                        )}
                      </div>
                      
                      {item.isSpecial && (
                        <div className="absolute top-3 right-3">
                          <Badge variant="premium">✨ Special</Badge>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h4 className="font-bold text-lg text-gray-900 group-hover:text-red-600 transition-colors line-clamp-1">
                          {item.name}
                        </h4>
                      </div>
                      
                      {item.description && (
                        <p className="text-gray-500 text-sm mb-4 line-clamp-2">{item.description}</p>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold" style={{ color: cafe.primaryColor }}>
                          ₹{item.price.toFixed(0)}
                        </span>
                        <button 
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-110 transition-transform"
                          style={{ backgroundColor: cafe.primaryColor }}
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Call Waiter Button */}
        {cafe.contactPhone && (
          <div className="fixed bottom-6 right-6 z-50">
            <a
              href={`tel:${cafe.contactPhone}`}
              className="flex items-center gap-3 px-6 py-4 rounded-full text-white shadow-2xl hover:scale-105 transition-transform"
              style={{ backgroundColor: cafe.primaryColor }}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="font-medium">Call Waiter</span>
            </a>
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      <Modal isOpen={!!selectedItem} onClose={() => setSelectedItem(null)} size="lg">
        {selectedItem && (
          <div>
            {selectedItem.imageUrl ? (
              <img src={selectedItem.imageUrl} alt={selectedItem.name} className="w-full h-72 object-cover" />
            ) : (
              <div className="w-full h-48 flex items-center justify-center text-7xl" style={{ backgroundColor: `${cafe.primaryColor}15` }}>
                🍽️
              </div>
            )}
            
            <div className="p-6">
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedItem.isVegetarian && <Badge variant="success">🥬 Vegetarian</Badge>}
                {selectedItem.isVegan && <Badge variant="success">🌱 Vegan</Badge>}
                {selectedItem.isSpicy && <Badge variant="error">🌶️ Spicy</Badge>}
                {selectedItem.isFeatured && <Badge variant="warning">⭐ Featured</Badge>}
                {selectedItem.isTrending && <Badge variant="error">🔥 Trending</Badge>}
                {selectedItem.isSpecial && <Badge variant="premium">✨ Special</Badge>}
              </div>
              
              <div className="flex items-start justify-between gap-4 mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{selectedItem.name}</h2>
                <span className="text-3xl font-bold whitespace-nowrap" style={{ color: cafe.primaryColor }}>
                  ₹{selectedItem.price.toFixed(0)}
                </span>
              </div>
              
              {selectedItem.description && (
                <p className="text-gray-600 mb-6 leading-relaxed">{selectedItem.description}</p>
              )}
              
              <div className="flex gap-4">
                <Button variant="outline" className="flex-1" onClick={() => setSelectedItem(null)}>
                  Close
                </Button>
                <Button className="flex-1" style={{ backgroundColor: cafe.primaryColor }} onClick={() => setSelectedItem(null)}>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add to Order
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-sm">
            Powered by <span className="text-white font-medium">CafeHub</span> • Digital Menu Platform
          </p>
        </div>
      </footer>
    </div>
  );
}
