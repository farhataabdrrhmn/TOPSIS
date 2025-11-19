import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COLORS = {
  'Gizi Baik': '#10b981',
  'Berisiko Kurang': '#f59e0b',
  'Gizi Kurang': '#f97316',
  'Gizi Buruk': '#ef4444',
};

export default function Dashboard({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API}/dashboard`);
      setStats(response.data);
    } catch (error) {
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="flex items-center justify-center h-64">
          <div className="text-xl text-emerald-600">Loading...</div>
        </div>
      </Layout>
    );
  }

  const distributionData = [
    { name: 'Gizi Baik', value: stats?.gizi_baik || 0, color: COLORS['Gizi Baik'] },
    { name: 'Berisiko Kurang', value: stats?.berisiko_kurang || 0, color: COLORS['Berisiko Kurang'] },
    { name: 'Gizi Kurang', value: stats?.gizi_kurang || 0, color: COLORS['Gizi Kurang'] },
    { name: 'Gizi Buruk', value: stats?.gizi_buruk || 0, color: COLORS['Gizi Buruk'] },
  ];

  const indicatorData = [
    { name: 'BB/U', value: stats?.rata_bb_u?.toFixed(2) || 0 },
    { name: 'TB/U', value: stats?.rata_tb_u?.toFixed(2) || 0 },
    { name: 'BB/TB', value: stats?.rata_bb_tb?.toFixed(2) || 0 },
    { name: 'MUAC', value: stats?.rata_muac?.toFixed(2) || 0 },
    { name: 'Konsumsi', value: stats?.rata_konsumsi?.toFixed(2) || 0 },
  ];

  return (
    <Layout user={user} onLogout={onLogout}>
      <div data-testid="dashboard-page" className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Dashboard</h1>
          <p className="text-gray-600">Selamat datang, {user.name}</p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-none shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Balita</CardTitle>
              <Users className="h-5 w-5 opacity-75" />
            </CardHeader>
            <CardContent>
              <div data-testid="total-balita" className="text-3xl font-bold">{stats?.total_balita || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border-emerald-200 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-emerald-700">Gizi Baik</CardTitle>
              <TrendingUp className="h-5 w-5 text-emerald-600" />
            </CardHeader>
            <CardContent>
              <div data-testid="gizi-baik" className="text-3xl font-bold text-emerald-600">{stats?.gizi_baik || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border-orange-200 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-orange-700">Berisiko Kurang</CardTitle>
              <Activity className="h-5 w-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div data-testid="berisiko-kurang" className="text-3xl font-bold text-orange-600">{stats?.berisiko_kurang || 0}</div>
            </CardContent>
          </Card>

          <Card className="bg-white border-red-200 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-red-700">Gizi Kurang/Buruk</CardTitle>
              <TrendingDown className="h-5 w-5 text-red-600" />
            </CardHeader>
            <CardContent>
              <div data-testid="gizi-kurang-buruk" className="text-3xl font-bold text-red-600">{(stats?.gizi_kurang || 0) + (stats?.gizi_buruk || 0)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Distribusi Status Gizi</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={distributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Rata-rata Indikator Gizi</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={indicatorData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{ background: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Bar dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
