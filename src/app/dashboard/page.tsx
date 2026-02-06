'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth, UserButton } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DashboardSkeleton } from '@/components/ui/skeleton';

interface Cafe {
  id: string;
  name: string;
  slug: string;
  subscriptionPlan: string;
  isActive: boolean;
  _count: {
    customers: number;
    activities: number;
    menuItems: number;
  };
}

export default function OwnerDashboard() {
  const { userId } = useAuth();
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    fetch('/api/owner/cafes')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setCafes(data.data);
        }
      })
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-2xl">☕</span>
            <span className="text-xl font-bold text-gradient">CafeHub</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard/create-cafe">
              <Button size="sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                New Cafe
              </Button>
            </Link>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <div className="mb-12 animate-slideUp">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back! 👋
          </h1>
          <p className="text-gray-600 text-lg">
            Manage your cafes and track performance from your dashboard.
          </p>
        </div>

        {cafes.length === 0 ? (
          /* Empty State */
          <Card variant="bordered" className="max-w-2xl mx-auto text-center animate-scaleIn">
            <CardContent className="py-16">
              <div className="w-24 h-24 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-5xl">🏪</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Create Your First Cafe
              </h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Get started by creating your cafe. You'll be able to manage menus, 
                customize branding, and use AI tools in minutes.
              </p>
              <Link href="/dashboard/create-cafe">
                <Button size="lg">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Create Your First Cafe
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid md:grid-cols-4 gap-6 mb-12 stagger-animation">
              <Card hover className="overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-red-500 to-red-600"></div>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Total Cafes</p>
                      <p className="text-3xl font-bold text-gray-900">{cafes.length}</p>
                    </div>
                    <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">🏪</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card hover className="overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-teal-500 to-teal-600"></div>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Total Customers</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {cafes.reduce((sum, c) => sum + c._count.customers, 0)}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">👥</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card hover className="overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-blue-500 to-blue-600"></div>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Total Views</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {cafes.reduce((sum, c) => sum + c._count.activities, 0)}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">📊</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card hover className="overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-purple-500 to-purple-600"></div>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Menu Items</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {cafes.reduce((sum, c) => sum + c._count.menuItems, 0)}
                      </p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <span className="text-2xl">📋</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Cafes Grid */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Your Cafes</h2>
              <Link href="/dashboard/create-cafe">
                <Button variant="outline" size="sm">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Cafe
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-animation">
              {cafes.map((cafe) => (
                <Link key={cafe.id} href={`/dashboard/cafe/${cafe.id}`}>
                  <Card hover className="h-full group cursor-pointer">
                    <CardContent className="p-6">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-red-400 to-red-500 rounded-xl flex items-center justify-center text-white text-2xl shadow-lg group-hover:scale-110 transition-transform">
                          {cafe.name.charAt(0)}
                        </div>
                        <Badge variant={cafe.subscriptionPlan === 'free' ? 'default' : 'premium'}>
                          {cafe.subscriptionPlan}
                        </Badge>
                      </div>

                      {/* Info */}
                      <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-red-600 transition-colors">
                        {cafe.name}
                      </h3>
                      <p className="text-gray-500 text-sm mb-4 flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                        /cafe/{cafe.slug}
                      </p>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                        <div className="text-center">
                          <p className="text-lg font-bold text-gray-900">{cafe._count.menuItems}</p>
                          <p className="text-xs text-gray-500">Items</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-gray-900">{cafe._count.customers}</p>
                          <p className="text-xs text-gray-500">Customers</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-gray-900">{cafe._count.activities}</p>
                          <p className="text-xs text-gray-500">Views</p>
                        </div>
                      </div>

                      {/* Status indicator */}
                      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                        <span className={`flex items-center gap-2 text-sm ${cafe.isActive ? 'text-green-600' : 'text-gray-500'}`}>
                          <span className={`w-2 h-2 rounded-full ${cafe.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                          {cafe.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <svg className="w-5 h-5 text-gray-400 group-hover:text-red-500 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
