import { useState } from 'react';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { toast } from 'sonner';
import { User, Lock } from 'lucide-react';

export default function UserSettings({ user, onLogout }) {
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: '',
  });

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwords.new !== passwords.confirm) {
      toast.error('Password baru tidak cocok');
      return;
    }

    if (passwords.new.length < 6) {
      toast.error('Password minimal 6 karakter');
      return;
    }

    // TODO: Implement password change API
    toast.info('Fitur ubah password akan segera tersedia');
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div data-testid="settings-page" className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Pengaturan Pengguna</h1>
          <p className="text-gray-600">Kelola profil dan keamanan akun Anda</p>
        </div>

        {/* Profile Info */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              <User className="w-5 h-5 text-emerald-600" />
              Informasi Profil
            </CardTitle>
            <CardDescription>Data akun Anda di sistem</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-gray-600">Nama</Label>
              <p className="text-lg font-semibold">{user.name}</p>
            </div>
            <div>
              <Label className="text-gray-600">Email</Label>
              <p className="text-lg font-semibold">{user.email}</p>
            </div>
            <div>
              <Label className="text-gray-600">Role</Label>
              <p className="text-lg font-semibold capitalize">{user.role}</p>
            </div>
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              <Lock className="w-5 h-5 text-emerald-600" />
              Ubah Password
            </CardTitle>
            <CardDescription>Perbarui password Anda untuk keamanan akun</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current">Password Saat Ini</Label>
                <Input
                  data-testid="current-password-input"
                  id="current"
                  type="password"
                  value={passwords.current}
                  onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                  placeholder="••••••••"
                  className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new">Password Baru</Label>
                <Input
                  data-testid="new-password-input"
                  id="new"
                  type="password"
                  value={passwords.new}
                  onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                  placeholder="••••••••"
                  className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm">Konfirmasi Password Baru</Label>
                <Input
                  data-testid="confirm-password-input"
                  id="confirm"
                  type="password"
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  placeholder="••••••••"
                  className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
              <Button
                data-testid="change-password-button"
                type="submit"
                className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all"
              >
                Ubah Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
