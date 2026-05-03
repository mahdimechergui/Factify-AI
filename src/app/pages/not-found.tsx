import { Link } from 'react-router';
import { Home, AlertCircle } from 'lucide-react';

export function NotFound() {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-[#0B1120] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="bg-red-100 dark:bg-red-950 text-red-600 dark:text-red-400 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h1 className="text-6xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
          Page Not Found
        </h2>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 dark:bg-[#06B6D4] dark:hover:bg-[#06B6D4]/90 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all"
        >
          <Home className="w-5 h-5" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}