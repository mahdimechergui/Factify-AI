// Utility functions for VeriGuard AI

export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getRiskColor(level: 'reliable' | 'suspicious' | 'high-risk') {
  switch (level) {
    case 'reliable':
      return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950';
    case 'suspicious':
      return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950';
    case 'high-risk':
      return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950';
  }
}
