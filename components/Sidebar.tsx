
import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { SHORTCUTS, COLORS } from '../constants';
import { Shortcut } from '../types';
import { loadCustomShortcuts, saveCustomShortcuts, mergeShortcuts, exportShortcutsToFile, importShortcutsFromFile } from '../utils/shortcuts';

interface SidebarProps {
  onSelectAlias: (alias: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onSelectAlias }) => {
  const { theme } = useTheme();
  const colors = COLORS[theme];
  const [shortcuts, setShortcuts] = useState<Shortcut[]>(SHORTCUTS);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Shortcut>>({
    name: '',
    url: '',
    alias: '',
    category: 'Other'
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 加载自定义快捷方式
  useEffect(() => {
    const customShortcuts = loadCustomShortcuts();
    const merged = mergeShortcuts(SHORTCUTS, customShortcuts);
    setShortcuts(merged);
  }, []);

  // 保存快捷方式
  const handleSaveShortcuts = (newShortcuts: Shortcut[]) => {
    setShortcuts(newShortcuts);
    // 只保存自定义的（非默认的）
    const customOnly = newShortcuts.filter(s => !SHORTCUTS.find(ds => ds.id === s.id));
    saveCustomShortcuts(customOnly);
  };

  // 添加快捷方式
  const handleAdd = () => {
    if (!formData.name || !formData.url || !formData.alias) {
      alert('请填写所有必填字段');
      return;
    }
    const newShortcut: Shortcut = {
      id: `custom-${Date.now()}`,
      name: formData.name!,
      url: formData.url!,
      alias: formData.alias!,
      category: formData.category || 'Other'
    };
    handleSaveShortcuts([...shortcuts, newShortcut]);
    setFormData({ name: '', url: '', alias: '', category: 'Other' });
    setShowAddForm(false);
  };

  // 编辑快捷方式
  const handleEdit = (id: string) => {
    const shortcut = shortcuts.find(s => s.id === id);
    if (shortcut) {
      setFormData(shortcut);
      setEditingId(id);
      setShowAddForm(true);
    }
  };

  // 保存编辑
  const handleSaveEdit = () => {
    if (!formData.name || !formData.url || !formData.alias || !editingId) {
      alert('请填写所有必填字段');
      return;
    }
    const updated = shortcuts.map(s => 
      s.id === editingId 
        ? { ...s, ...formData } as Shortcut
        : s
    );
    handleSaveShortcuts(updated);
    setFormData({ name: '', url: '', alias: '', category: 'Other' });
    setEditingId(null);
    setShowAddForm(false);
  };

  // 删除快捷方式
  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个快捷方式吗？')) {
      const updated = shortcuts.filter(s => s.id !== id);
      handleSaveShortcuts(updated);
    }
  };

  // 导出
  const handleExport = () => {
    try {
      exportShortcutsToFile(shortcuts);
    } catch (error) {
      alert('导出失败：' + (error as Error).message);
    }
  };

  // 导入
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const imported = await importShortcutsFromFile(file);
      handleSaveShortcuts([...shortcuts, ...imported]);
      alert(`成功导入 ${imported.length} 个快捷方式`);
    } catch (error) {
      alert('导入失败：' + (error as Error).message);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div 
      className="w-64 h-full backdrop-blur-2xl border-r flex flex-col hidden md:flex z-10 transition-colors"
      style={{
        backgroundColor: colors.sidebarBg,
        borderColor: colors.border,
      }}
    >
      <div className="p-6 flex-1 overflow-hidden flex flex-col">
        {/* Apple 风格的简易标识 */}
        <div className="flex items-center gap-3 mb-10 px-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span 
            className="font-semibold tracking-tight text-lg transition-colors"
            style={{ color: colors.textPrimary }}
          >
            控制台
          </span>
        </div>

        <nav className="space-y-8 flex-1 overflow-hidden flex flex-col">
          <div>
            <h3 
              className="text-[11px] font-semibold uppercase tracking-widest mb-4 px-2 transition-colors"
              style={{ color: colors.textMuted }}
            >
              主视图
            </h3>
            <ul className="space-y-1">
              <li 
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-[13px] font-medium transition-all shadow-sm"
                style={{
                  color: colors.textPrimary,
                  backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                }}
              >
                <span style={{ color: colors.accent }}>●</span> 终端列表
              </li>
              <li 
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all text-[13px] font-medium"
                style={{
                  color: colors.textMuted,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = colors.textPrimary;
                  e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = colors.textMuted;
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span style={{ color: theme === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)' }}>○</span> 工作空间
              </li>
            </ul>
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 
                className="text-[11px] font-semibold uppercase tracking-widest transition-colors"
                style={{ color: colors.textMuted }}
              >
                快捷别名
              </h3>
              <div className="flex gap-1">
                <button
                  onClick={() => {
                    setIsEditing(!isEditing);
                    setShowAddForm(false);
                    setEditingId(null);
                  }}
                  className="text-[10px] px-2 py-1 rounded transition-all"
                  style={{
                    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                    color: colors.textMuted,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
                    e.currentTarget.style.color = colors.textPrimary;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
                    e.currentTarget.style.color = colors.textMuted;
                  }}
                  title="编辑模式"
                >
                  {isEditing ? '✓' : '✎'}
                </button>
                {!showAddForm && (
                  <button
                    onClick={() => {
                      setShowAddForm(true);
                      setEditingId(null);
                      setFormData({ name: '', url: '', alias: '', category: 'Other' });
                    }}
                    className="text-[10px] px-2 py-1 rounded transition-all"
                  style={{
                    backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                    color: colors.textMuted,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
                    e.currentTarget.style.color = colors.textPrimary;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
                    e.currentTarget.style.color = colors.textMuted;
                  }}
                    title="添加"
                  >
                    +
                  </button>
                )}
              </div>
            </div>

            {/* 添加/编辑表单 */}
            {showAddForm && (
              <div 
                className="mb-4 p-3 rounded-lg border space-y-2 transition-colors"
                style={{
                  backgroundColor: colors.inputBg,
                  borderColor: colors.border,
                }}
              >
                <input
                  type="text"
                  placeholder="名称"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-2 py-1.5 border rounded text-[12px] focus:outline-none transition-colors"
                  style={{
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
                  onBlur={(e) => e.currentTarget.style.borderColor = colors.border}
                />
                <input
                  type="text"
                  placeholder="URL"
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  className="w-full px-2 py-1.5 border rounded text-[12px] focus:outline-none transition-colors"
                  style={{
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
                  onBlur={(e) => e.currentTarget.style.borderColor = colors.border}
                />
                <input
                  type="text"
                  placeholder="别名"
                  value={formData.alias}
                  onChange={(e) => setFormData({ ...formData, alias: e.target.value })}
                  className="w-full px-2 py-1.5 border rounded text-[12px] focus:outline-none transition-colors"
                  style={{
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
                  onBlur={(e) => e.currentTarget.style.borderColor = colors.border}
                />
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as Shortcut['category'] })}
                  className="w-full px-2 py-1.5 border rounded text-[12px] focus:outline-none transition-colors"
                  style={{
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = colors.accent}
                  onBlur={(e) => e.currentTarget.style.borderColor = colors.border}
                >
                  <option value="Work">Work</option>
                  <option value="Social">Social</option>
                  <option value="Dev">Dev</option>
                  <option value="Other">Other</option>
                </select>
                <div className="flex gap-2">
                  <button
                    onClick={editingId ? handleSaveEdit : handleAdd}
                    className="flex-1 px-2 py-1.5 rounded text-[11px] transition-all"
                    style={{
                      backgroundColor: `${colors.accent}33`,
                      color: colors.accent,
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${colors.accent}4D`}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = `${colors.accent}33`}
                  >
                    {editingId ? '保存' : '添加'}
                  </button>
                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingId(null);
                      setFormData({ name: '', url: '', alias: '', category: 'Other' });
                    }}
                    className="flex-1 px-2 py-1.5 rounded text-[11px] transition-all"
                    style={{
                      backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                      color: colors.textMuted,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
                    }}
                  >
                    取消
                  </button>
                </div>
              </div>
            )}

            <div 
              className="space-y-1 overflow-y-auto overflow-x-hidden flex-1 pr-2 custom-scrollbar"
              style={{ minHeight: 0 }}
            >
              {shortcuts.map(s => (
                <div 
                  key={s.id}
                  className="group flex items-center justify-between px-3 py-2.5 rounded-lg transition-all border border-transparent"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div 
                    onClick={() => !isEditing && onSelectAlias(s.alias)}
                    className="flex-1 flex flex-col cursor-pointer"
                  >
                    <span 
                      className="text-[13px] font-medium transition-colors"
                      style={{ color: colors.textPrimary }}
                    >
                      {s.name}
                    </span>
                    <span 
                      className="text-[10px] transition-colors"
                      style={{ color: colors.textMuted }}
                    >
                      {s.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {isEditing && (
                      <>
                        <button
                          onClick={() => handleEdit(s.id)}
                          className="text-[10px] px-1.5 py-0.5 rounded transition-all"
                          style={{
                            backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                            color: colors.accent,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
                          }}
                          title="编辑"
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="text-[10px] px-1.5 py-0.5 rounded transition-all"
                          style={{
                            backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                            color: colors.red,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
                          }}
                          title="删除"
                        >
                          ×
                        </button>
                      </>
                    )}
                    {!isEditing && (
                      <kbd 
                        className="hidden group-hover:block text-[10px] px-1.5 py-0.5 rounded font-mono border transition-colors"
                        style={{
                          backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                          color: colors.accent,
                          borderColor: colors.border,
                        }}
                      >
                        {s.alias}
                      </kbd>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </nav>
      </div>
      
      <div 
        className="mt-auto p-5 border-t space-y-3 transition-colors"
        style={{ borderColor: colors.border }}
      >
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="flex-1 px-3 py-2 rounded text-[11px] transition-all"
            style={{
              backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
              color: colors.textMuted,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
              e.currentTarget.style.color = colors.textPrimary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.color = colors.textMuted;
            }}
          >
            导出
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 px-3 py-2 rounded text-[11px] transition-all"
            style={{
              backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
              color: colors.textMuted,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
              e.currentTarget.style.color = colors.textPrimary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.color = colors.textMuted;
            }}
          >
            导入
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
        <div 
          className="flex items-center gap-3 px-2 py-1 text-xs font-medium transition-colors"
          style={{ color: colors.textMuted }}
        >
          <div 
            className="w-1.5 h-1.5 rounded-full"
            style={{ 
              backgroundColor: colors.green,
              boxShadow: `0 0 8px ${colors.green}80`,
            }}
          ></div>
          本地运行环境已就绪
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
