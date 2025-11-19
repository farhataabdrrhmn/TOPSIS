import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { Save, ArrowLeft } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function InputData({ user, onLogout }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nama: '',
    umur_bulan: '',
    jenis_kelamin: '',
    bb_u: '',
    tb_u: '',
    bb_tb: '',
    muac: '',
    konsumsi: '',
  });

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Convert string to numbers
      const dataToSend = {
        ...formData,
        umur_bulan: parseInt(formData.umur_bulan),
        bb_u: parseFloat(formData.bb_u),
        tb_u: parseFloat(formData.tb_u),
        bb_tb: parseFloat(formData.bb_tb),
        muac: parseFloat(formData.muac),
        konsumsi: parseInt(formData.konsumsi),
      };

      await axios.post(`${API}/balita`, dataToSend);
      toast.success('Data balita berhasil disimpan!');
      navigate('/manajemen-data');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Gagal menyimpan data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div data-testid="input-data-page" className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Button
            data-testid="back-to-dashboard-button"
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Button>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Input Data Balita</CardTitle>
            <CardDescription>
              Masukkan data antropometri dan konsumsi makanan balita
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="nama">Nama Balita *</Label>
                  <Input
                    data-testid="nama-input"
                    id="nama"
                    value={formData.nama}
                    onChange={(e) => handleChange('nama', e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    required
                    className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="umur_bulan">Umur (bulan) *</Label>
                  <Input
                    data-testid="umur-input"
                    id="umur_bulan"
                    type="number"
                    value={formData.umur_bulan}
                    onChange={(e) => handleChange('umur_bulan', e.target.value)}
                    placeholder="Contoh: 12"
                    min="0"
                    max="60"
                    required
                    className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jenis_kelamin">Jenis Kelamin *</Label>
                  <Select
                    value={formData.jenis_kelamin}
                    onValueChange={(value) => handleChange('jenis_kelamin', value)}
                    required
                  >
                    <SelectTrigger data-testid="jenis-kelamin-select" className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500">
                      <SelectValue placeholder="Pilih jenis kelamin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L">Laki-laki</SelectItem>
                      <SelectItem value="P">Perempuan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bb_u">BB/U (kg) *</Label>
                  <Input
                    data-testid="bb-u-input"
                    id="bb_u"
                    type="number"
                    step="0.1"
                    value={formData.bb_u}
                    onChange={(e) => handleChange('bb_u', e.target.value)}
                    placeholder="Berat Badan per Umur"
                    required
                    className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tb_u">TB/U (cm) *</Label>
                  <Input
                    data-testid="tb-u-input"
                    id="tb_u"
                    type="number"
                    step="0.1"
                    value={formData.tb_u}
                    onChange={(e) => handleChange('tb_u', e.target.value)}
                    placeholder="Tinggi Badan per Umur"
                    required
                    className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bb_tb">BB/TB (kg/cm) *</Label>
                  <Input
                    data-testid="bb-tb-input"
                    id="bb_tb"
                    type="number"
                    step="0.1"
                    value={formData.bb_tb}
                    onChange={(e) => handleChange('bb_tb', e.target.value)}
                    placeholder="Berat Badan per Tinggi Badan"
                    required
                    className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="muac">MUAC (cm) *</Label>
                  <Input
                    data-testid="muac-input"
                    id="muac"
                    type="number"
                    step="0.1"
                    value={formData.muac}
                    onChange={(e) => handleChange('muac', e.target.value)}
                    placeholder="Lingkar Lengan Atas"
                    required
                    className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="konsumsi">Frekuensi Konsumsi (kali/hari) *</Label>
                  <Input
                    data-testid="konsumsi-input"
                    id="konsumsi"
                    type="number"
                    value={formData.konsumsi}
                    onChange={(e) => handleChange('konsumsi', e.target.value)}
                    placeholder="Contoh: 3"
                    min="0"
                    required
                    className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  data-testid="save-button"
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all"
                >
                  <Save className="w-4 h-4" />
                  {loading ? 'Menyimpan...' : 'Simpan Data'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/manajemen-data')}
                  disabled={loading}
                >
                  Batal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
