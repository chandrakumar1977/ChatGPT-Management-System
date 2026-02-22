export const USER_ROLES = {
  FREE_USER: 'FREE_USER',
  PREMIUM_USER: 'PREMIUM_USER',
  DEVELOPER: 'DEVELOPER',
  PROMPT_ENGINEER: 'PROMPT_ENGINEER',
  AI_RESEARCHER: 'AI_RESEARCHER',
  CONTENT_MODERATOR: 'CONTENT_MODERATOR',
  ADMIN: 'ADMIN',
};

export const SUBSCRIPTION_TIERS = {
  FREE: 'FREE',
  PREMIUM: 'PREMIUM',
  ENTERPRISE: 'ENTERPRISE',
};

export const MESSAGE_TYPES = {
  USER: 'USER',
  ASSISTANT: 'ASSISTANT',
  SYSTEM: 'SYSTEM',
};

export const AI_MODELS = {
  GPT_35: 'GPT-3.5',
  GPT_4: 'GPT-4',
  CLAUDE: 'Claude',
  BARD: 'Bard',
};

export const CATEGORIES = [
  'General',
  'Technical',
  'Creative',
  'Business',
  'Education',
  'Research',
  'Entertainment',
  'Health',
  'Finance',
  'Other',
];

export const SORT_OPTIONS = [
  { value: 'createdDate', label: 'Created Date' },
  { value: 'updatedDate', label: 'Updated Date' },
  { value: 'title', label: 'Title' },
  { value: 'category', label: 'Category' },
];

export const SORT_DIRECTIONS = [
  { value: 'DESC', label: 'Descending' },
  { value: 'ASC', label: 'Ascending' },
];

export const PAGE_SIZES = [10, 20, 50, 100];

export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
};
