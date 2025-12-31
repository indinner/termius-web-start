
import { Shortcut } from './types';

export const SHORTCUTS: Shortcut[] = [
  { id: '1', name: 'GitHub', url: 'https://github.com', alias: 'gh', category: 'Dev' },
  { id: '2', name: 'Bilibili', url: 'https://www.bilibili.com', alias: 'bi', category: 'Social' },
  { id: '3', name: 'Stack Overflow', url: 'https://stackoverflow.com', alias: 'so', category: 'Dev' },
  { id: '4', name: '知乎', url: 'https://www.zhihu.com', alias: 'zh', category: 'Social' },
  { id: '5', name: '微博', url: 'https://weibo.com', alias: 'wb', category: 'Social' },
  { id: '6', name: 'V2EX', url: 'https://v2ex.com', alias: 'v2', category: 'Dev' },
  { id: '7', name: 'ChatGPT', url: 'https://chat.openai.com', alias: 'ai', category: 'Work' },
  { id: '8', name: 'Claude', url: 'https://claude.ai', alias: 'cl', category: 'Work' },
];

export const SEARCH_ENGINE_URL = "https://www.google.com/search?q=";

export const TERMINAL_PROMPT = "user@macbook-pro:~$";

export const COLORS = {
  dark: {
    bg: "#050505",
    glass: "rgba(20, 20, 25, 0.7)",
    border: "rgba(255, 255, 255, 0.08)",
    accent: "#007AFF", // Apple Blue
    textMuted: "#86868b",
    textPrimary: "#f5f5f7",
    purple: "#BF5AF2",
    green: "#32D74B",
    red: "#FF453A",
    blue: "#0A84FF",
    sidebarBg: "rgba(0, 0, 0, 0.4)",
    topBarBg: "rgba(0, 0, 0, 0.2)",
    inputBg: "rgba(255, 255, 255, 0.05)",
  },
  light: {
    bg: "#f5f5f7",
    glass: "rgba(255, 255, 255, 0.7)",
    border: "rgba(0, 0, 0, 0.1)",
    accent: "#007AFF", // Apple Blue
    textMuted: "#6e6e73",
    textPrimary: "#1d1d1f",
    purple: "#BF5AF2",
    green: "#30d158",
    red: "#ff3b30",
    blue: "#0A84FF",
    sidebarBg: "rgba(255, 255, 255, 0.6)",
    topBarBg: "rgba(255, 255, 255, 0.4)",
    inputBg: "rgba(0, 0, 0, 0.05)",
  }
};
