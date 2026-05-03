import { Link, useLocation } from 'react-router';
import { Sun, Moon, User } from 'lucide-react';
import logo from '../../assets/logo-factify.png';
import { useTheme } from '../context/theme-context';
import { Footer } from './footer';

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-white dark:bg-[#0B1120] transition-colors duration-300 flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0F1629] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/home" className="flex items-center gap-2.5">
              <div className="relative">
                <img src={logo} alt="Factify AI" className="w-24 h-24 object-contain" />
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                Factify AI
              </span>
            </Link>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center gap-1">
              <NavLink to="/home" active={isActive('/home')}>
                Home
              </NavLink>
              <NavLink to="/analyze" active={isActive('/analyze')}>
                Analyze
              </NavLink>
              <NavLink to="/reports" active={isActive('/reports')}>
                Historic
              </NavLink>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'light' ? (
                  <Moon className="w-5 h-5 text-gray-700" />
                ) : (
                  <Sun className="w-5 h-5 text-gray-300" />
                )}
              </button>

              {/* Profile/Settings Icon */}
              <Link
                to="/settings"
                className="p-2 rounded-lg bg-[#1E3A8A] hover:bg-[#1E3A8A]/90 dark:bg-[#06B6D4] dark:hover:bg-[#06B6D4]/90 transition-colors"
              >
                <User className="w-5 h-5 text-white" />
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 px-4 py-3">
          <div className="flex items-center justify-around">
            <MobileNavLink to="/home" active={isActive('/home')}>
              Home
            </MobileNavLink>
            <MobileNavLink to="/analyze" active={isActive('/analyze')}>
              Analyze
            </MobileNavLink>
            <MobileNavLink to="/reports" active={isActive('/reports')}>
              Historic
            </MobileNavLink>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

function NavLink({
  to,
  active,
  children,
}: {
  to: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className={`px-4 py-2 rounded-lg transition-all ${active
          ? 'bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 text-[#1E3A8A] dark:text-[#06B6D4] font-medium'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
    >
      {children}
    </Link>
  );
}

function MobileNavLink({
  to,
  active,
  children,
}: {
  to: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className={`text-sm px-3 py-1.5 rounded-lg transition-all ${active
          ? 'bg-[#1E3A8A]/10 dark:bg-[#06B6D4]/10 text-[#1E3A8A] dark:text-[#06B6D4] font-medium'
          : 'text-gray-600 dark:text-gray-400'
        }`}
    >
      {children}
    </Link>
  );
}