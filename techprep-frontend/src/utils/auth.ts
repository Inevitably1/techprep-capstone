/**
 * Check if user is admin
 */
export const isAdmin = (user: any | null): boolean => {
  return user?.userRole === 'admin';
};

/**
 * Check if user is logged in
 */
export const isLoggedIn = (user: any | null): boolean => {
  return user !== null;
};

/**
 * Parse tags from JSON string
 */
export const parseTagsFromString = (tagsStr?: string): string[] => {
  if (!tagsStr) return [];
  try {
    return JSON.parse(tagsStr);
  } catch {
    return [];
  }
};

/**
 * Format tags for display
 */
export const formatTagsForDisplay = (tags?: string[]): string[] => {
  return tags || [];
};
