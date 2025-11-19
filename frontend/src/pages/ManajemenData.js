import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';
import { toast } from 'sonner';
import { Plus, Search, Edit, Trash2, Download } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const KATEGORI_COLORS = {
  'Gizi Baik': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Berisiko Kurang': 'bg-amber-100 text-amber-800 border-amber-200',
  'Gizi Kurang': 'bg-orange-100 text-orange-800 border-orange-200',
  'Gizi Buruk': 'bg-red-100 text-red-800 border-red-200',
};

export default function ManajemenData({ user, onLogout }) {
  const navigate = useNavigate();
  const [balitaList, setBalitaList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    fetchBalita();
  }, []);

  useEffect(() => {
    filterData();
  }, [searchQuery, balitaList]);

  const fetchBalita = async () => {
    try {
      const response = await axios.get(`${API}/balita`);
      setBalitaList(response.data);
    } catch (error) {
      toast.error('Gagal memuat data balita');
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    if (!searchQuery) {
      setFilteredList(balitaList);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = balitaList.filter(
      (b) =>
        b.nama.toLowerCase().includes(query) ||
        b.jenis_kelamin.toLowerCase().includes(query) ||
        (b.kategori && b.kategori.toLowerCase().includes(query))
    );
    setFilteredList(filtered);
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API}/balita/${deleteId}`);
      toast.success('Data balita berhasil dihapus');
      setDeleteId(null);
      fetchBalita();
    } catch (error) {
      toast.error('Gagal menghapus data');
    }
  };

  const exportToCSV = () => {
    if (balitaList.length === 0) {
      toast.error('Tidak ada data untuk diekspor');
      return;
    }

    const headers = ['Nama', 'Umur (bulan)', 'Jenis Kelamin', 'BB/U', 'TB/U', 'BB/TB', 'MUAC', 'Konsumsi', 'Skor TOPSIS', 'Kategori'];
    const rows = balitaList.map(b => [
      b.nama,
      b.umur_bulan,
      b.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan',
      b.bb_u,
      b.tb_u,
      b.bb_tb,
      b.muac,
      b.konsumsi,
      b.skor_topsis?.toFixed(4) || '',
      b.kategori || ''
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.join(',') + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `data_balita_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('Data berhasil diekspor');
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div data-testid="manajemen-data-page" className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Manajemen Data Balita</h1>
            <p className="text-gray-600">Kelola data antropometri balita</p>
          </div>
          <div className="flex gap-2">
            <Button
              data-testid="export-csv-button"
              onClick={exportToCSV}
              variant="outline"
              className="flex items-center gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
            <Button
              data-testid="add-data-button"
              onClick={() => navigate('/input-data')}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all"
            >
              <Plus className="w-4 h-4" />
              Tambah Data
            </Button>
          </div>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Daftar Balita</CardTitle>
                <CardDescription>Total: {balitaList.length} balita</CardDescription>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  data-testid="search-input"
                  placeholder="Cari nama, jenis kelamin..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : filteredList.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchQuery ? 'Tidak ada hasil pencarian' : 'Belum ada data balita'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nama</TableHead>
                      <TableHead>Umur</TableHead>
                      <TableHead>L/P</TableHead>
                      <TableHead>BB/U</TableHead>
                      <TableHead>TB/U</TableHead>
                      <TableHead>BB/TB</TableHead>
                      <TableHead>MUAC</TableHead>
                      <TableHead>Konsumsi</TableHead>
                      <TableHead>Skor</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredList.map((balita) => (
                      <TableRow key={balita.id}>
                        <TableCell className="font-medium">{balita.nama}</TableCell>
                        <TableCell>{balita.umur_bulan} bln</TableCell>
                        <TableCell>{balita.jenis_kelamin}</TableCell>
                        <TableCell>{balita.bb_u}</TableCell>
                        <TableCell>{balita.tb_u}</TableCell>
                        <TableCell>{balita.bb_tb}</TableCell>
                        <TableCell>{balita.muac}</TableCell>
                        <TableCell>{balita.konsumsi}x</TableCell>
                        <TableCell>
                          {balita.skor_topsis > 0 ? (
                            <span className="font-semibold text-emerald-700">
                              {balita.skor_topsis.toFixed(3)}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {balita.kategori ? (
                            <Badge className={KATEGORI_COLORS[balita.kategori] || 'bg-gray-100 text-gray-800'}>
                              {balita.kategori}
                            </Badge>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              data-testid={`edit-button-${balita.id}`}
                              size="sm"
                              variant="ghost"
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              data-testid={`delete-button-${balita.id}`}
                              size="sm"
                              variant="ghost"
                              onClick={() => setDeleteId(balita.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Hapus</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus data balita ini? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              data-testid="confirm-delete-button"
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
