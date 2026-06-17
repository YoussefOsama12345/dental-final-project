import type { Appointment, WayOfCommunication } from '@/types/models';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const formatDate = (dateStr: string): string => {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const month = MONTHS[parseInt(parts[1], 10) - 1] || parts[1];
  const day = parseInt(parts[2], 10);
  return `${month} ${day}, ${parts[0]}`;
};

export const formatTime = (timeStr: string): string => {
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${ampm}`;
};

export const getRelativeTime = (dateStr: string): string => {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();

  if (diffMs < 0) {
    const futureDays = Math.ceil(Math.abs(diffMs) / 86400000);
    if (futureDays === 0) return 'Today';
    if (futureDays === 1) return 'Tomorrow';
    return `In ${futureDays} days`;
  }

  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  if (diffMonths < 1) return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;
  if (diffMonths < 12) return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
  const diffYears = Math.floor(diffMonths / 12);
  return `${diffYears} year${diffYears > 1 ? 's' : ''} ago`;
};

export const getInitials = (name: string | null | undefined): string => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.substring(0, 2).toUpperCase();
};

export type CommunicationIcon = 'message-circle' | 'phone' | 'video';

export const getCommunicationIcon = (type: WayOfCommunication | string): CommunicationIcon => {
  if (type === 'Voice Call') return 'phone';
  if (type === 'Video Call') return 'video';
  return 'message-circle';
};

export const getCommunicationLabel = (type: WayOfCommunication | string): string => {
  if (type === 'Voice Call') return 'Voice Call';
  if (type === 'Video Call') return 'Video Call';
  return 'Messaging';
};

export const parsePatientName = (appointment: Appointment): string => {
  if (appointment.notes) {
    const nameMatch = appointment.notes.match(/Name:\s*(.+?)(?:\n|,|$)/i);
    if (nameMatch) return nameMatch[1].trim();
    const lines = appointment.notes.split('\n');
    if (lines[0] && lines[0].length < 50 && !lines[0].includes(':')) {
      return lines[0].trim();
    }
  }
  return `Patient #${appointment.patient}`;
};

export const getStatusColor = (status: string): { bg: string; text: string } => {
  switch (status) {
    case 'upcoming':
      return { bg: '#E0F2FE', text: '#0284C7' };
    case 'completed':
      return { bg: '#D1FAE5', text: '#047857' };
    case 'cancelled':
      return { bg: '#FEE2E2', text: '#DC2626' };
    default:
      return { bg: '#F3F4F6', text: '#6B7280' };
  }
};

const AVATAR_COLORS = ['#0095CF', '#04CF9E', '#6366F1', '#F59E0B', '#EC4899'];

export const getAvatarColor = (name: string): string => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

export const getTimeGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
};
