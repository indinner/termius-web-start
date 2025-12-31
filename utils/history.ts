const HISTORY_STORAGE_KEY = 'termius_command_history';
const MAX_HISTORY_SIZE = 100;

/**
 * 从 localStorage 加载历史记录
 */
export const loadHistory = (): string[] => {
  try {
    const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (stored) {
      const history = JSON.parse(stored);
      return Array.isArray(history) ? history : [];
    }
  } catch (error) {
    console.error('Failed to load history:', error);
  }
  return [];
};

/**
 * 保存历史记录到 localStorage
 */
export const saveHistory = (history: string[]): void => {
  try {
    // 限制历史记录数量，只保留最新的
    const limitedHistory = history.slice(0, MAX_HISTORY_SIZE);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(limitedHistory));
  } catch (error) {
    console.error('Failed to save history:', error);
  }
};

/**
 * 添加新的历史记录项
 */
export const addHistoryItem = (command: string): void => {
  if (!command.trim()) return;
  
  const history = loadHistory();
  // 移除重复项（如果存在）
  const filtered = history.filter(item => item !== command);
  // 添加到开头
  const updated = [command, ...filtered];
  saveHistory(updated);
};

/**
 * 根据输入搜索匹配的历史记录
 */
export const searchHistory = (input: string, maxResults: number = 10): string[] => {
  if (!input.trim()) return [];
  
  const history = loadHistory();
  const lowerInput = input.toLowerCase();
  
  // 过滤并排序：完全匹配优先，然后按前缀匹配，最后是包含匹配
  const matches = history
    .filter(item => item.toLowerCase().includes(lowerInput))
    .sort((a, b) => {
      const aLower = a.toLowerCase();
      const bLower = b.toLowerCase();
      
      // 完全匹配优先
      if (aLower === lowerInput) return -1;
      if (bLower === lowerInput) return 1;
      
      // 前缀匹配优先
      const aStarts = aLower.startsWith(lowerInput);
      const bStarts = bLower.startsWith(lowerInput);
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      
      // 按位置排序（匹配位置越靠前越好）
      const aIndex = aLower.indexOf(lowerInput);
      const bIndex = bLower.indexOf(lowerInput);
      return aIndex - bIndex;
    })
    .slice(0, maxResults);
  
  return matches;
};

/**
 * 清空历史记录
 */
export const clearHistory = (): void => {
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear history:', error);
  }
};

