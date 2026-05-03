import { ROLE_LABELS, STATUS_LABELS } from '../config/constants';

export function formatCurrency(value) {
  if (value === null || value === undefined || value === '') return 'Not set';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value));
}

export function formatDate(value, withTime = false) {
  if (!value) return 'Not set';

  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    ...(withTime ? { timeStyle: 'short' } : {}),
  }).format(new Date(value));
}

export function roleLabel(role) {
  return ROLE_LABELS[role] || role || 'Unknown';
}

export function statusLabel(status) {
  return STATUS_LABELS[status] || status || 'Unknown';
}

export function titleCase(value) {
  if (!value) return '';
  return value
    .split('_')
    .join(' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
