import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { User, Lock, Moon, Sun, LogOut } from 'lucide-react';
import { useTheme } from '../context/theme-context';
import api from '../services/api';

export function Settings() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/me');
      setName(`${response.data.nom} ${response.data.prenom}`);
      setEmail(response.data.email);
    } catch (error) {
      console.error('Error fetching profile:', error);
      // specific error handling if needed, e.g. token expired
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      // We need to split name back into nom/prenom for the API
      const nameParts = name.split(' ');
      const nom = nameParts[0];
      const prenom = nameParts.slice(1).join(' ');

      const response = await api.put('/auth/profile', {
        nom,
        prenom,
        email
      });
      setMessage({ type: 'success', text: response.data.message });
      // Update local storage user data if needed
    } catch (error: any) {
      console.error('Profile update error:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const response = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      setMessage({ type: 'success', text: response.data.message });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error('Password change error:', error);
      setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to change password' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-[#0B1120] py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Settings
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your account settings and preferences
          </p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message.text}
          </div>
        )}

        <div className="space-y-6">
          {/* Profile Information */}
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 p-3 rounded-lg">
                <User className="w-6 h-6 text-[#1E3A8A] dark:text-[#06B6D4]" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Profile Information
              </h2>
            </div>
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0B1120] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#06B6D4] text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0B1120] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#06B6D4] text-gray-900 dark:text-white"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 dark:bg-[#06B6D4] dark:hover:bg-[#06B6D4]/90 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 p-3 rounded-lg">
                <Lock className="w-6 h-6 text-[#1E3A8A] dark:text-[#06B6D4]" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Change Password
              </h2>
            </div>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0B1120] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#06B6D4] text-gray-900 dark:text-white"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0B1120] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#06B6D4] text-gray-900 dark:text-white"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0B1120] border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] dark:focus:ring-[#06B6D4] text-gray-900 dark:text-white"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 dark:bg-[#06B6D4] dark:hover:bg-[#06B6D4]/90 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>

          {/* Appearance */}
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 p-3 rounded-lg">
                {theme === 'light' ? (
                  <Sun className="w-6 h-6 text-[#1E3A8A] dark:text-[#06B6D4]" />
                ) : (
                  <Moon className="w-6 h-6 text-[#1E3A8A] dark:text-[#06B6D4]" />
                )}
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Appearance
              </h2>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white mb-1">
                  Theme
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Choose between light and dark mode
                </p>
              </div>
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 px-4 py-2.5 rounded-lg transition-colors"
              >
                {theme === 'light' ? (
                  <>
                    <Moon className="w-5 h-5 text-gray-700" />
                    <span className="text-gray-900 font-medium">Dark</span>
                  </>
                ) : (
                  <>
                    <Sun className="w-5 h-5 text-gray-300" />
                    <span className="text-white font-medium">Light</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Logout */}
          <div className="bg-white dark:bg-[#0F1629] rounded-2xl shadow-lg p-8 border border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-red-100 dark:bg-red-950 p-3 rounded-lg">
                <LogOut className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Sign Out
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Sign out of your account and return to the login page
            </p>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
