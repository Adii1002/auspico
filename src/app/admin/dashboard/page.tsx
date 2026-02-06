'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@clerk/nextjs';
import { Button } from '@/components/ui/button';

interface AdminMetrics {
  totalCafes: number;
  totalUsers: number;
  totalRequests: number;
  aiRequestsThisMonth: number;
  activeSubscriptions: number;
  featureFlagsCount: number;
  timestamp: string;
}

export default function AdminDashboard() {
  const { userId } = useAuth();
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [cafes, setCafes] = useState([]);

  useEffect(() => {
    if (!userId) return;

    Promise.all([
      fetch('/api/admin/metrics').then((res) => res.json()),
      fetch('/api/admin/cafes').then((res) => res.json()),
    ]).then(([metricsData, cafesData]) => {
      if (metricsData.success) {
        setMetrics(metricsData.data);
      }
      if (cafesData.success) {
        setCafes(cafesData.data);
      }
    }).finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-600">Platform metrics and management</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* System Metrics (NO REVENUE/BILLING DATA) */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-4xl font-bold text-blue-600">
              {metrics?.totalCafes}
            </div>
            <p className="text-gray-600 mt-2">Total Cafes</p>
            <p className="text-gray-400 text-sm mt-1">
              {metrics?.activeSubscriptions} active
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-4xl font-bold text-green-600">
              {metrics?.totalUsers}
            </div>
            <p className="text-gray-600 mt-2">Total Users</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-4xl font-bold text-purple-600">
              {metrics?.aiRequestsThisMonth}
            </div>
            <p className="text-gray-600 mt-2">AI Requests (This Month)</p>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="font-bold text-blue-900 mb-2">🔒 Privacy & Security</h3>
          <p className="text-blue-800 text-sm">
            Admin dashboard shows system metrics only. Cafe revenue, billing, and
            customer personal data are NOT accessible to admins. Each cafe maintains
            complete data isolation.
          </p>
        </div>

        {/* Cafes Management */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Cafes Management</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-3">Name</th>
                  <th className="text-left py-3">Owner Email</th>
                  <th className="text-left py-3">Plan</th>
                  <th className="text-left py-3">Status</th>
                  <th className="text-left py-3">Items</th>
                  <th className="text-left py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {cafes.map((cafe: any) => (
                  <tr key={cafe.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 font-medium">{cafe.name}</td>
                    <td className="py-3 text-gray-600">{cafe.owner.email}</td>
                    <td className="py-3">
                      <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs">
                        {cafe.subscriptionPlan}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${
                          cafe.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {cafe.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3">{cafe._count.menuItems}</td>
                    <td className="py-3">
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
