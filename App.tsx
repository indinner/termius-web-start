
import React, { useState } from 'react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Terminal from './components/Terminal';
import { COLORS } from './constants';

const AppContent: React.FC = () => {
  const [externalInput, setExternalInput] = useState<string | undefined>(undefined);
  const { theme } = useTheme();
  const colors = COLORS[theme];

  const handleAliasSelect = (alias: string) => {
    setExternalInput(alias);
    setTimeout(() => setExternalInput(undefined), 100);
  };

  return (
    <div 
      className="flex h-screen w-screen overflow-hidden relative transition-colors"
      style={{ 
        backgroundColor: colors.bg,
        color: colors.textPrimary,
      }}
    >
      {/* 侧边栏自带毛玻璃 */}
      <Sidebar onSelectAlias={handleAliasSelect} />

      {/* 主视图区域 */}
      <div 
        className="flex-1 flex flex-col min-w-0 transition-colors"
        style={{
          background: theme === 'dark' 
            ? 'linear-gradient(to top right, rgba(0, 0, 0, 0.2), transparent, rgba(255, 255, 255, 0.02))'
            : 'linear-gradient(to top right, rgba(255, 255, 255, 0.3), transparent, rgba(0, 0, 0, 0.02))'
        }}
      >
        <TopBar />
        
        <main className="flex-1 relative overflow-hidden" style={{ minHeight: 0 }}>
          <Terminal externalInput={externalInput} />
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
};

export default App;
