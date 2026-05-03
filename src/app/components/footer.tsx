import { ShieldCheck } from 'lucide-react';
import logo from '../../assets/logo-factify.png';

export function Footer() {
  return (
    <footer className="bg-white dark:bg-[#0F1629] border-t border-gray-200 dark:border-gray-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <img src={logo} alt="Factify AI" className="w-6 h-6 object-contain" />
            <span className="font-bold text-gray-900 dark:text-white">
              Factify AI
            </span>
          </div>

          {/* Links */}
          <div className="flex gap-6">
            <p className="text-sm text-gray-600 dark:text-gray-400">Developed By Members of AI Nexus Club</p>
          </div>

          {/* Copyright */}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            © 2026 Factify AI
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="text-sm text-gray-600 dark:text-gray-400 hover:text-[#1E3A8A] dark:hover:text-[#06B6D4] transition-colors"
    >
      {children}
    </a>
  );
}