
import React, { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { COLORS } from '../constants';

const TopBar: React.FC = () => {
  const [time, setTime] = useState(new Date());
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const colors = COLORS[theme];

  return (
    <div 
      className="h-12 backdrop-blur-lg border-b flex items-center justify-between px-6 shrink-0 z-10 transition-colors"
      style={{
        backgroundColor: colors.topBarBg,
        borderColor: colors.border,
      }}
    >
      <div className="flex items-center gap-4">
        {/* 精修的 macOS 控制按钮 */}
        <div 
          className="flex items-center gap-2 pr-4 border-r"
          style={{ borderColor: colors.border }}
        >
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-[#FF5F57] border border-black/10 shadow-inner"></div>
            <div className="w-3 h-3 rounded-full bg-[#FEBC2E] border border-black/10 shadow-inner"></div>
            <div className="w-3 h-3 rounded-full bg-[#28C840] border border-black/10 shadow-inner"></div>
          </div>
        </div>
        <span 
          className="text-[12px] font-medium flex items-center gap-2 transition-colors"
          style={{ color: colors.textMuted }}
        >
           <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
           localhost
        </span>
      </div>

      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2 group cursor-default">
          <span 
            className="text-[10px] font-bold uppercase tracking-widest group-hover:transition-colors"
            style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.4)' }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.accent}
            onMouseLeave={(e) => e.currentTarget.style.color = theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.4)'}
          >
            Net:
          </span>
          <span 
            className="text-[11px] font-semibold"
            style={{ color: colors.green }}
          >
            12ms
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span 
            className="text-[12px] font-semibold transition-colors"
            style={{ color: colors.textPrimary }}
          >
            {time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
          </span>
          <span 
            className="text-[12px] font-medium transition-colors"
            style={{ color: colors.textMuted }}
          >
            {time.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
          </span>
        </div>
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg transition-all hover:bg-opacity-20"
          style={{ 
            backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
          }}
          title={theme === 'dark' ? '切换到白天模式' : '切换到夜晚模式'}
        >
          {theme === 'dark' ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: colors.textPrimary }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: colors.textPrimary }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};

export default TopBar;
