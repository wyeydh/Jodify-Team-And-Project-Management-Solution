/**
 * dateUtils.js
 * Centralized, elegant date & time formatting across Jodify.
 * Formats: 'Nov 24, 2026', 'Nov 24, 2026 • 04:30 PM', '09:15 AM'
 */

export function formatDate(dateInput, fallback = '—') {
  if (!dateInput) return fallback;
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return fallback;

  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatDateTime(dateInput, fallback = '—') {
  if (!dateInput) return fallback;
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return fallback;

  const dateStr = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const timeStr = d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  return `${dateStr} • ${timeStr}`;
}

export function formatTime(dateInput, fallback = '—') {
  if (!dateInput) return fallback;
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return fallback;

  return d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatFullDate(dateInput = new Date()) {
  const d = new Date(dateInput);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}
