import { useState } from 'react';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { Activity, Shield, TrendingUp } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function LandingPage({ onLogin }) {
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, {
        email,
        password,
      });
      toast.success('Login berhasil!');
      onLogin(response.data);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-cyan-50 to-teal-50 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
      <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-teal-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>

      <div className="relative z-10">
        {!showLogin ? (
          <div className="container mx-auto px-4 py-16">
            <div className="max-w-6xl mx-auto">
              {/* Header */}
              <div className="text-center mb-16">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl mb-6 shadow-lg">
                  <Activity className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  Sistem Pendukung Keputusan<br />Penilaian Status Gizi Balita
                </h1>
                <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                  Platform digital untuk menilai status gizi anak balita menggunakan metode TOPSIS dengan bobot otomatis berbasis Entropi
                </p>
                <Button
                  data-testid="login-button"
                  onClick={() => setShowLogin(true)}
                  className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                  Masuk ke Sistem
                </Button>
              </div>

              {/* Features */}
              <div className="grid md:grid-cols-3 gap-8 mt-16">
                <Card className="bg-white/80 backdrop-blur-sm border-emerald-100 hover:shadow-xl transition-all hover:-translate-y-1">
                  <CardHeader>
                    <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                      <Activity className="w-6 h-6 text-emerald-600" />
                    </div>
                    <CardTitle className="text-xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Penilaian Akurat</CardTitle>
                    <CardDescription>
                      Menggunakan metode TOPSIS dengan bobot objektif dari Entropi untuk hasil yang akurat
                    </CardDescription>
                  </CardHeader>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-emerald-100 hover:shadow-xl transition-all hover:-translate-y-1">
                  <CardHeader>
                    <div className="w-12 h-12 bg-cyan-100 rounded-lg flex items-center justify-center mb-4">
                      <TrendingUp className="w-6 h-6 text-cyan-600" />
                    </div>
                    <CardTitle className="text-xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Dashboard Lengkap</CardTitle>
                    <CardDescription>
                      Visualisasi data status gizi balita dengan grafik dan statistik yang mudah dipahami
                    </CardDescription>
                  </CardHeader>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm border-emerald-100 hover:shadow-xl transition-all hover:-translate-y-1">
                  <CardHeader>
                    <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-4">
                      <Shield className="w-6 h-6 text-teal-600" />
                    </div>
                    <CardTitle className="text-xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Manajemen Data</CardTitle>
                    <CardDescription>
                      Kelola data balita dengan mudah, termasuk tambah, edit, hapus, dan export data
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>
            </div>
          </div>
        ) : (
          <div className="min-h-screen flex items-center justify-center px-4">
            <Card className="w-full max-w-md bg-white/90 backdrop-blur-sm shadow-2xl">
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl text-center" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Login</CardTitle>
                <CardDescription className="text-center">
                  Masukkan email dan password untuk mengakses sistem
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      data-testid="email-input"
                      id="email"
                      type="email"
                      placeholder="nama@puskesmas.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      data-testid="password-input"
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                    />
                  </div>
                  <Button
                    data-testid="submit-login-button"
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-5 rounded-xl shadow-lg hover:shadow-xl transition-all"
                  >
                    {loading ? 'Loading...' : 'Login'}
                  </Button>
                  <Button
                    data-testid="back-button"
                    type="button"
                    variant="ghost"
                    onClick={() => setShowLogin(false)}
                    className="w-full"
                  >
                    Kembali
                  </Button>
                </form>
                <div className="mt-6 p-4 bg-emerald-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Demo Login:</p>
                  <p className="text-xs text-gray-500">Admin: admin@puskesmas.com / admin123</p>
                  <p className="text-xs text-gray-500">Petugas: petugas@puskesmas.com / petugas123</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
