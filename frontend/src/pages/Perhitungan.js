import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { toast } from 'sonner';
import { Calculator, Trophy, TrendingUp } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const KATEGORI_COLORS = {
  'Gizi Baik': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Berisiko Kurang': 'bg-amber-100 text-amber-800 border-amber-200',
  'Gizi Kurang': 'bg-orange-100 text-orange-800 border-orange-200',
  'Gizi Buruk': 'bg-red-100 text-red-800 border-red-200',
};

export default function Perhitungan({ user, onLogout }) {
  const [loading, setLoading] = useState(false);
  const [hasil, setHasil] = useState(null);
  const [balitaCount, setBalitaCount] = useState(0);

  useEffect(() => {
    fetchBalitaCount();
  }, []);

  const fetchBalitaCount = async () => {
    try {
      const response = await axios.get(`${API}/balita`);
      setBalitaCount(response.data.length);
    } catch (error) {
      console.error('Failed to fetch balita count');
    }
  };

  const handleHitung = async () => {
    if (balitaCount === 0) {
      toast.error('Tidak ada data balita untuk dihitung');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/hitung`);
      setHasil(response.data);
      toast.success('Perhitungan berhasil!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Perhitungan gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div data-testid="perhitungan-page" className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Perhitungan Status Gizi</h1>
          <p className="text-gray-600">Jalankan perhitungan menggunakan metode Entropi dan TOPSIS</p>
        </div>

        {/* Action Card */}
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 shadow-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center">
                <Calculator className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Jalankan Perhitungan</CardTitle>
                <CardDescription>
                  Total data balita: <span className="font-semibold">{balitaCount}</span>
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button
              data-testid="hitung-button"
              onClick={handleHitung}
              disabled={loading || balitaCount === 0}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all"
            >
              {loading ? 'Menghitung...' : 'Hitung Status Gizi'}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {hasil && (
          <div className="space-y-6">
            {/* Bobot Entropi */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  Bobot Entropi
                </CardTitle>
                <CardDescription>
                  Bobot objektif yang dihitung berdasarkan metode entropi
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {['BB/U', 'TB/U', 'BB/TB', 'MUAC', 'Konsumsi'].map((name, i) => (
                    <div key={i} className="text-center p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                      <p className="text-sm text-gray-600 mb-1">{name}</p>
                      <p className="text-xl font-bold text-emerald-700">
                        {hasil.bobot_entropi[i].toFixed(4)}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Ranking TOPSIS */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  <Trophy className="w-5 h-5 text-amber-600" />
                  Hasil Ranking TOPSIS
                </CardTitle>
                <CardDescription>
                  Ranking balita berdasarkan skor TOPSIS (semakin tinggi semakin baik)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">Rank</TableHead>
                        <TableHead>Nama Balita</TableHead>
                        <TableHead>Skor TOPSIS</TableHead>
                        <TableHead>Kategori Gizi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {hasil.hasil_topsis.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-bold">
                            <div className="w-8 h-8 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold">
                              {item.ranking}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{item.nama}</TableCell>
                          <TableCell>
                            <span className="font-semibold text-emerald-700">
                              {item.skor.toFixed(4)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Badge className={KATEGORI_COLORS[item.kategori] || 'bg-gray-100 text-gray-800'}>
                              {item.kategori}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
