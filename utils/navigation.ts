
import { SHORTCUTS, SEARCH_ENGINE_URL } from '../constants';
import { Shortcut } from '../types';
import { loadCustomShortcuts, mergeShortcuts } from './shortcuts';

/**
 * Checks if a string looks like a valid URL
 */
export const isUrl = (input: string): boolean => {
  // Simple regex for URL detection
  const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
  // Also check if it looks like an IP address
  const ipPattern = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}(:[0-9]+)?$/;
  
  // If it has no spaces and contains a dot, or matches patterns
  return !input.includes(' ') && (urlPattern.test(input) || ipPattern.test(input) || input.includes('.'));
};

/**
 * Gets the current shortcuts list (merged default + custom)
 */
export const getCurrentShortcuts = (): Shortcut[] => {
  const customShortcuts = loadCustomShortcuts();
  return mergeShortcuts(SHORTCUTS, customShortcuts);
};

/**
 * Processes the input and returns the destination URL
 */
export const resolveDestination = (input: string): string => {
  const trimmed = input.trim();
  if (!trimmed) return '';

  // Get current shortcuts (including custom ones)
  const shortcuts = getCurrentShortcuts();

  // 1. Check Aliases
  const shortcut = shortcuts.find(s => s.alias.toLowerCase() === trimmed.toLowerCase());
  if (shortcut) return shortcut.url;

  // 2. Check if it's a direct URL
  if (isUrl(trimmed)) {
    return trimmed.startsWith('http') ? trimmed : `http://${trimmed}`;
  }

  // 3. Default to Search
  return `${SEARCH_ENGINE_URL}${encodeURIComponent(trimmed)}`;
};
