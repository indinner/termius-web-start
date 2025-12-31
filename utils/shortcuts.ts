import { Shortcut } from '../types';

const STORAGE_KEY = 'termius_custom_shortcuts';

/**
 * 从 localStorage 加载自定义快捷方式
 */
export const loadCustomShortcuts = (): Shortcut[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // 将 timestamp 字符串转换回 Date 对象
      return parsed.map((s: any) => ({
        ...s,
        timestamp: s.timestamp ? new Date(s.timestamp) : new Date()
      }));
    }
  } catch (error) {
    console.error('Failed to load custom shortcuts:', error);
  }
  return [];
};

/**
 * 保存自定义快捷方式到 localStorage
 */
export const saveCustomShortcuts = (shortcuts: Shortcut[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shortcuts));
  } catch (error) {
    console.error('Failed to save custom shortcuts:', error);
  }
};

/**
 * 合并默认快捷方式和自定义快捷方式
 */
export const mergeShortcuts = (defaultShortcuts: Shortcut[], customShortcuts: Shortcut[]): Shortcut[] => {
  // 使用 Map 来去重，优先使用自定义的
  const shortcutMap = new Map<string, Shortcut>();
  
  // 先添加默认的
  defaultShortcuts.forEach(s => shortcutMap.set(s.id, s));
  
  // 再添加自定义的（会覆盖同 id 的默认项）
  customShortcuts.forEach(s => shortcutMap.set(s.id, s));
  
  return Array.from(shortcutMap.values());
};

/**
 * 导出快捷方式到 JSON 文件
 */
export const exportShortcutsToFile = (shortcuts: Shortcut[]): void => {
  try {
    const dataStr = JSON.stringify(shortcuts, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `termius-shortcuts-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to export shortcuts:', error);
    throw error;
  }
};

/**
 * 从 JSON 文件导入快捷方式
 */
export const importShortcutsFromFile = (file: File): Promise<Shortcut[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        
        // 验证数据格式
        if (!Array.isArray(parsed)) {
          throw new Error('Invalid file format: expected an array');
        }
        
        // 验证每个快捷方式的基本字段
        const shortcuts = parsed.map((item: any, index: number) => {
          if (!item.id || !item.name || !item.url || !item.alias || !item.category) {
            throw new Error(`Invalid shortcut at index ${index}: missing required fields`);
          }
          return {
            id: item.id,
            name: item.name,
            url: item.url,
            alias: item.alias,
            category: item.category as Shortcut['category']
          };
        });
        
        resolve(shortcuts);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

