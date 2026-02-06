'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { StatsCard } from '@/components/ui/stats-card';

interface PageProps {
  params: Promise<{
    cafeId: string;
  }>;
}

interface AnalyticsData {
  overview: {
    totalViews: number;
    menuViews: number;
    uniqueVisitors: number;
    avgTimeOnPage: number;
    viewsChange: number;
    visitorsChange: number;
  };
  topItems: Array<{
    id: string;
    name: string;
    views: number;
    orders: number;
  }>;
  hourlyTraffic: Array<{ hour: string; views: number }>;
  weeklyViews: Array<{ day: string; views: number }>;
}

export default function AnalyticsPage({ params: paramsPromise }: PageProps) {
  const params = use(paramsPromise);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d');

  useEffect(() => {
    // Simulate loading analytics data
    setLoading(true);
    setTimeout(() => {
      setAnalytics({
        overview: {
          totalViews: 2847,
          menuViews: 1923,
          uniqueVisitors: 891,
          avgTimeOnPage: 245,
          viewsChange: 12.5,
          visitorsChange: 8.3,
        },
        topItems: [
          { id: '1', name: 'Margherita Pizza', views: 342, orders: 156 },
          { id: '2', name: 'Cappuccino', views: 298, orders: 203 },
          { id: '3', name: 'Caesar Salad', views: 234, orders: 98 },
          { id: '4', name: 'Tiramisu', views: 189, orders: 87 },
          { id: '5', name: 'Espresso', views: 156, orders: 145 },
        ],
        hourlyTraffic: [
          { hour: '6am', views: 12 },
          { hour: '8am', views: 45 },
          { hour: '10am', views: 78 },
          { hour: '12pm', views: 156 },
          { hour: '2pm', views: 98 },
          { hour: '4pm', views: 134 },
          { hour: '6pm', views: 189 },
          { hour: '8pm', views: 145 },
          { hour: '10pm', views: 67 },
        ],
        weeklyViews: [
          { day: 'Mon', views: 324 },
          { day: 'Tue', views: 287 },
          { day: 'Wed', views: 345 },
          { day: 'Thu', views: 412 },
          { day: 'Fri', views: 534 },
          { day: 'Sat', views: 623 },
          { day: 'Sun', views: 322 },
        ],
      });
      setLoading(false);
    }, 1000);
  }, [timeRange]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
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
                  <span className="text-2xl">📊</span>
                  Analytics
                </h1>
                <p className="text-gray-500 text-sm">Track your cafe's performance</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              {(['7d', '30d', '90d'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    timeRange === range
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {range === '7d' ? 'Week' : range === '30d' ? 'Month' : 'Quarter'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {loading ? (
          <div className="space-y-8">
            {/* Loading Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="h-4 w-24 bg-gray-200 rounded animate-pulse mb-2" />
                    <div className="h-8 w-16 bg-gray-300 rounded animate-pulse" />
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              {[...Array(2)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <div className="h-48 bg-gray-100 rounded animate-pulse" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : analytics && (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Total Views"
                value={analytics.overview.totalViews.toLocaleString()}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                }
                change={analytics.overview.viewsChange}
                changeLabel={`from last ${timeRange === '7d' ? 'week' : timeRange === '30d' ? 'month' : 'quarter'}`}
              />
              <StatsCard
                title="Unique Visitors"
                value={analytics.overview.uniqueVisitors.toLocaleString()}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                }
                change={analytics.overview.visitorsChange}
                variant="success"
              />
              <StatsCard
                title="Menu Views"
                value={analytics.overview.menuViews.toLocaleString()}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                }
                variant="info"
              />
              <StatsCard
                title="Avg. Time on Page"
                value={formatTime(analytics.overview.avgTimeOnPage)}
                icon={
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                variant="warning"
              />
            </div>

            {/* Charts Row */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Weekly Views Chart */}
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle>Weekly Views</CardTitle>
                  <CardDescription>Page views over the past week</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between h-48 gap-2 px-4">
                    {analytics.weeklyViews.map((day, index) => {
                      const maxViews = Math.max(...analytics.weeklyViews.map(d => d.views));
                      const height = (day.views / maxViews) * 100;
                      return (
                        <div key={day.day} className="flex flex-col items-center gap-2 flex-1">
                          <div className="text-xs text-gray-500 font-medium">{day.views}</div>
                          <div 
                            className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-md transition-all hover:from-blue-600 hover:to-blue-500 cursor-pointer" 
                            style={{ height: `${height}%`, minHeight: '8px' }}
                            title={`${day.day}: ${day.views} views`}
                          />
                          <span className="text-xs text-gray-600">{day.day}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Hourly Traffic Chart */}
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle>Hourly Traffic</CardTitle>
                  <CardDescription>Peak hours for customer visits</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between h-48 gap-1 px-4">
                    {analytics.hourlyTraffic.map((hour, index) => {
                      const maxViews = Math.max(...analytics.hourlyTraffic.map(h => h.views));
                      const height = (hour.views / maxViews) * 100;
                      const isPeak = hour.views > maxViews * 0.7;
                      return (
                        <div key={hour.hour} className="flex flex-col items-center gap-2 flex-1">
                          <div 
                            className={`w-full rounded-t-md transition-all cursor-pointer ${
                              isPeak 
                                ? 'bg-gradient-to-t from-orange-500 to-amber-400' 
                                : 'bg-gradient-to-t from-green-500 to-green-400'
                            }`} 
                            style={{ height: `${height}%`, minHeight: '8px' }}
                            title={`${hour.hour}: ${hour.views} views`}
                          />
                          <span className="text-xs text-gray-600 -rotate-45">{hour.hour}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Items & Insights */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Top Menu Items */}
              <Card variant="elevated" className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Top Menu Items</CardTitle>
                  <CardDescription>Most viewed and ordered items</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.topItems.map((item, index) => (
                      <div key={item.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                          index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{item.name}</p>
                          <p className="text-sm text-gray-500">{item.views} views</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="success">{item.orders} orders</Badge>
                          <p className="text-xs text-gray-500 mt-1">
                            {((item.orders / item.views) * 100).toFixed(0)}% conversion
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Insights */}
              <Card variant="elevated">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span>💡</span>
                    Quick Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                    <p className="font-medium text-green-800">📈 Growing Traffic</p>
                    <p className="text-sm text-green-600">Your page views increased by {analytics.overview.viewsChange}% this week</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="font-medium text-blue-800">⏰ Peak Hours</p>
                    <p className="text-sm text-blue-600">Most visitors come between 6-8 PM</p>
                  </div>
                  <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                    <p className="font-medium text-amber-800">🍕 Best Seller</p>
                    <p className="text-sm text-amber-600">Margherita Pizza has the highest conversion rate</p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                    <p className="font-medium text-purple-800">📅 Best Day</p>
                    <p className="text-sm text-purple-600">Saturday brings the most traffic</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Export Section */}
            <Card className="bg-gradient-to-r from-slate-800 to-slate-900 text-white">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-1">Export Analytics Report</h3>
                  <p className="text-slate-400">Download detailed analytics in PDF or CSV format</p>
                </div>
                <div className="flex gap-3">
                  <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    PDF
                  </button>
                  <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    CSV
                  </button>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
