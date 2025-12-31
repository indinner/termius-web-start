
import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { TerminalLine } from '../types';
import { TERMINAL_PROMPT, COLORS } from '../constants';
import { resolveDestination, getCurrentShortcuts } from '../utils/navigation';
import { loadHistory, addHistoryItem, searchHistory } from '../utils/history';

interface TerminalProps {
  externalInput?: string;
}

const Terminal: React.FC<TerminalProps> = ({ externalInput }) => {
  const { theme } = useTheme();
  const colors = COLORS[theme];
  const [lines, setLines] = useState<TerminalLine[]>([
    { text: "System Kernel v15.4.0 (AArch64) initialized successfully.", type: 'info', timestamp: new Date() },
    { text: "Ready for input. Type 'help' for guidance.", type: 'output', timestamp: new Date() },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [historySuggestions, setHistorySuggestions] = useState<string[]>([]);
  const [suggestionIndex, setSuggestionIndex] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // 初始化时加载历史记录
  useEffect(() => {
    const savedHistory = loadHistory();
    setHistory(savedHistory);
  }, []);

  useEffect(() => {
    if (externalInput) {
      handleCommand(externalInput);
    }
  }, [externalInput]);

  // 输入变化时自动检索历史记录
  useEffect(() => {
    if (input.trim()) {
      const suggestions = searchHistory(input, 8);
      setHistorySuggestions(suggestions);
      setSuggestionIndex(-1);
    } else {
      setHistorySuggestions([]);
      setSuggestionIndex(-1);
    }
  }, [input]);

  // 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      // 使用 requestAnimationFrame 确保 DOM 已更新
      requestAnimationFrame(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      });
    }
  }, [lines]);

  const addLine = (text: string, type: TerminalLine['type'] = 'output') => {
    setLines(prev => [...prev, { text, type, timestamp: new Date() }]);
  };

  const handleCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    if (!trimmed) return;

    setLines(prev => [...prev, { text: `${TERMINAL_PROMPT} ${cmd}`, type: 'input', timestamp: new Date() }]);
    
    // 保存到历史记录（持久化）
    addHistoryItem(cmd);
    const updatedHistory = loadHistory();
    setHistory(updatedHistory);
    setHistoryIndex(-1);
    setHistorySuggestions([]);
    setSuggestionIndex(-1);

    if (trimmed === 'help') {
      addLine("可用指令指南：", 'info');
      addLine("  ls          - 查看所有书签", 'output');
      addLine("  clear       - 清屏", 'output');
      addLine("  whoami      - 节点信息", 'output');
      addLine("  [别名]      - 快速访问 (如 'bi' 访问 Bilibili)", 'output');
      addLine("  [任意内容]  - 执行全局搜索或跳转 URL", 'output');
    } else if (trimmed === 'ls') {
      addLine("配置节点清单：", 'info');
      getCurrentShortcuts().forEach(s => {
        addLine(`  ${s.alias.padEnd(8)} → ${s.name}`, 'output');
      });
    } else if (trimmed === 'clear') {
      setLines([]);
    } else if (trimmed === 'whoami') {
      addLine("Device: MacBook Pro", 'output');
      addLine("Runtime: React Native Browser Runtime", 'output');
      addLine(`Node Time: ${new Date().toLocaleString('zh-CN')}`, 'output');
    } else {
      const dest = resolveDestination(cmd);
      if (dest) {
        addLine(`正在连接远程主机: ${dest}`, 'success');
        setTimeout(() => window.open(dest, '_blank'), 600);
      }
    }
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // 如果有历史记录提示，优先处理提示导航
    if (historySuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        // 按下键选择：从第一个开始，向下移动
        if (suggestionIndex === -1) {
          // 第一次按下键，选择第一个
          setSuggestionIndex(0);
          setInput(historySuggestions[0]);
        } else if (suggestionIndex < historySuggestions.length - 1) {
          // 向下移动
          const nextIdx = suggestionIndex + 1;
          setSuggestionIndex(nextIdx);
          setInput(historySuggestions[nextIdx]);
        }
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (suggestionIndex > 0) {
          // 向上移动
          const nextIdx = suggestionIndex - 1;
          setSuggestionIndex(nextIdx);
          setInput(historySuggestions[nextIdx]);
        } else if (suggestionIndex === 0) {
          // 已经到第一个，取消选择
          setSuggestionIndex(-1);
        }
        return;
      } else if (e.key === 'Tab' && suggestionIndex >= 0) {
        e.preventDefault();
        if (historySuggestions[suggestionIndex]) {
          setInput(historySuggestions[suggestionIndex]);
          setSuggestionIndex(-1);
          setHistorySuggestions([]);
        }
        return;
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setHistorySuggestions([]);
        setSuggestionIndex(-1);
        return;
      }
    }

    // 处理普通历史记录导航（当没有提示时）
    if (e.key === 'Enter') {
      handleCommand(input);
    } else if (e.key === 'ArrowUp' && historySuggestions.length === 0) {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown' && historySuggestions.length === 0) {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistoryIndex(-1);
        setInput("");
      }
    }
  };

  return (
    <div 
      className="flex-1 flex flex-col h-full bg-transparent terminal-font relative"
      onClick={() => inputRef.current?.focus()}
    >
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden p-10 pt-12 scroll-smooth space-y-2 selection:bg-blue-500/30"
        style={{
          minHeight: 0, // 确保 flex 子元素可以缩小
        }}
      >
        {lines.map((line, i) => (
          <div key={i} className="flex flex-wrap break-all leading-relaxed whitespace-pre-wrap opacity-90 hover:opacity-100 transition-opacity">
            <span 
              className="mr-3 font-bold transition-colors"
              style={{ 
                color: line.type === 'input' ? colors.purple : line.type === 'info' ? colors.blue : line.type === 'success' ? colors.green : colors.textMuted 
              }}
            >
              {line.type === 'input' ? '❯' : '::'}
            </span>
            <span 
              className="text-[14px] transition-colors"
              style={{ color: line.type === 'input' ? colors.textPrimary : colors.textPrimary }}
            >
              {line.text}
            </span>
          </div>
        ))}
        
        <div className="relative">
          <div className="flex items-center mt-4">
            <span 
              className="font-bold mr-3 shrink-0 transition-colors"
              style={{ color: colors.accent }}
            >
              ❯
            </span>
            <input
              ref={inputRef}
              type="text"
              className="flex-1 bg-transparent border-none outline-none h-6 text-[14px] transition-colors"
              style={{
                color: colors.textPrimary,
                caretColor: colors.accent,
              }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              spellCheck={false}
              autoComplete="off"
            />
          </div>
          
          {/* 历史记录提示列表 - 显示在输入框下方 */}
          {historySuggestions.length > 0 && (
            <div 
              ref={suggestionsRef}
              className="absolute top-full left-0 right-0 mt-2 max-h-48 overflow-y-auto rounded-md border backdrop-blur-sm shadow-lg z-10"
              style={{
                backgroundColor: theme === 'dark' ? 'rgba(0, 0, 0, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                borderColor: colors.textMuted + '40',
              }}
            >
              {historySuggestions.map((suggestion, idx) => (
                <div
                  key={idx}
                  className="px-4 py-2 cursor-pointer text-sm transition-colors flex items-center"
                  style={{
                    backgroundColor: suggestionIndex === idx ? colors.accent + '30' : 'transparent',
                    color: colors.textPrimary,
                  }}
                  onMouseEnter={() => setSuggestionIndex(idx)}
                  onClick={() => {
                    setInput(suggestion);
                    setHistorySuggestions([]);
                    setSuggestionIndex(-1);
                    inputRef.current?.focus();
                  }}
                >
                  <span className="mr-2 opacity-50">⌘</span>
                  <span>{suggestion}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Terminal;
