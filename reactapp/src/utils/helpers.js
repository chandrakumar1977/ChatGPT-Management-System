export const formatDate = (dateString) => {
  if (!dateString) return '';
  
  // Parse date string properly
  // Backend sends LocalDateTime like: "2025-10-13T20:26:00"
  // We need to parse this as local time, not UTC
  let date;
  
  // Remove 'Z' if present and parse as local time
  const cleanDateString = dateString.replace('Z', '');
  
  // Check if it has timezone offset
  const hasTimezoneOffset = /[+-]\d{2}:\d{2}$/.test(cleanDateString);
  
  if (hasTimezoneOffset) {
    // Has timezone offset, parse normally
    date = new Date(dateString);
  } else {
    // No timezone - parse as local time
    // Split the ISO string and create date with local timezone
    const parts = cleanDateString.match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
    if (parts) {
      const [, year, month, day, hour, minute, second] = parts;
      date = new Date(year, month - 1, day, hour, minute, second);
    } else {
      // Fallback
      date = new Date(cleanDateString);
    }
  }
  
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  
  // Parse date string properly
  // Backend sends LocalDateTime which may come as:
  // - "2025-10-14T19:23:00" (no timezone - treat as local)
  // - "2025-10-14T19:23:00Z" (UTC)
  // - "2025-10-14T19:23:00+05:30" (with timezone offset)
  
  let date;
  
  // Remove 'Z' if present and parse as local time
  // Backend LocalDateTime should be interpreted as server's local time
  const cleanDateString = dateString.replace('Z', '');
  
  // Check if it has timezone offset like +05:30 or -08:00
  const hasTimezoneOffset = /[+-]\d{2}:\d{2}$/.test(cleanDateString);
  
  if (hasTimezoneOffset) {
    // Has timezone offset, parse normally
    date = new Date(dateString);
  } else {
    // No timezone - parse as local time
    // Split the ISO string and create date with local timezone
    const parts = cleanDateString.match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
    if (parts) {
      const [, year, month, day, hour, minute, second] = parts;
      date = new Date(year, month - 1, day, hour, minute, second);
    } else {
      // Fallback - try parsing directly
      date = new Date(cleanDateString);
    }
  }
  
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  // Handle edge cases
  if (diffInSeconds < 0) return 'Just now'; // Future date, treat as now
  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 120) return '1 minute ago';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 7200) return '1 hour ago';
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 172800) return '1 day ago';
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  if (diffInSeconds < 1209600) return '1 week ago';
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
  
  return formatDate(dateString);
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const getRoleBadgeColor = (role) => {
  const colors = {
    ADMIN: 'bg-red-100 text-red-800',
    AI_RESEARCHER: 'bg-purple-100 text-purple-800',
    PROMPT_ENGINEER: 'bg-blue-100 text-blue-800',
    CONTENT_MODERATOR: 'bg-yellow-100 text-yellow-800',
    PREMIUM_USER: 'bg-green-100 text-green-800',
    DEVELOPER: 'bg-indigo-100 text-indigo-800',
    FREE_USER: 'bg-gray-100 text-gray-800',
  };
  return colors[role] || colors.FREE_USER;
};

export const getSubscriptionBadgeColor = (tier) => {
  const colors = {
    ENTERPRISE: 'bg-purple-100 text-purple-800',
    PREMIUM: 'bg-blue-100 text-blue-800',
    FREE: 'bg-gray-100 text-gray-800',
  };
  return colors[tier] || colors.FREE;
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    return false;
  }
};

export const downloadAsFile = (content, filename) => {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
