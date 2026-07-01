import React from 'react';
import { 
  Home, 
  Compass, 
  BookOpen, 
  Edit3, 
  GitMerge, 
  BrainCircuit, 
  Settings, 
  Award,
  ChevronDown,
  BookMarked,
  Search,
  HelpCircle,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { Project } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  projects: Project[];
  activeProject: Project;
  setActiveProject: (project: Project) => void;
  totalWordsToday: number;
  totalWordsWeek: number;
  totalWordsAccumulated: number;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  projects,
  activeProject,
  setActiveProject,
  totalWordsToday,
  totalWordsWeek,
  totalWordsAccumulated
}: SidebarProps) {
  const [showProjectDropdown, setShowProjectDropdown] = React.useState(false);

  const navItems = [
    { id: 'dashboard', label: '工作台', icon: Home },
    { id: 'outline', label: '大纲细纲', icon: GitMerge },
    { id: 'bible', label: '项目圣经', icon: BookOpen },
    { id: 'editor', label: '章节写作', icon: Edit3 },
    { id: 'inspiration', label: '灵感卡片', icon: Compass },
    { id: 'review', label: '审稿工作', icon: BrainCircuit },
    { id: 'models', label: '模型配置', icon: Cpu },
  ];

  return (
    <aside className="w-64 bg-[#F2F0E9] text-[#4A4843] border-r border-[#EAE7DF] flex flex-col h-screen select-none shrink-0 font-sans" id="studio-sidebar">
      {/* App Logo */}
      <div className="p-5 border-b border-[#EAE7DF] flex items-center justify-between" id="sidebar-logo">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#828D7B] w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
            写
          </div>
          <div>
            <h1 className="font-bold text-[#4A4843] text-sm tracking-wide">墨研云端工作室</h1>
            <span className="text-[10px] text-[#8C8980] font-mono">v1.4.0 • 旗舰版</span>
          </div>
        </div>
      </div>

      {/* Project Selector */}
      <div className="p-4 border-b border-[#EAE7DF] relative" id="sidebar-project-selector">
        <span className="text-[10px] text-[#8C8980] block mb-1.5 font-bold uppercase tracking-wider">当前写作项目</span>
        <button 
          onClick={() => setShowProjectDropdown(!showProjectDropdown)}
          className="w-full bg-white/60 hover:bg-white text-left px-3 py-2 rounded-lg border border-[#E6E2D9] text-[#4A4843] text-xs flex items-center justify-between transition-all duration-150 shadow-sm"
          id="project-selector-btn"
        >
          <div className="flex items-center gap-2 truncate">
            <div className="w-4 h-4 bg-[#828D7B]/10 rounded border border-[#828D7B]/20 flex items-center justify-center">
              <BookMarked className="w-2.5 h-2.5 text-[#828D7B]" />
            </div>
            <span className="font-medium truncate">{activeProject.name}</span>
          </div>
          <ChevronDown className={`w-3.5 h-3.5 text-[#8C8980] transition-transform ${showProjectDropdown ? 'rotate-180' : ''}`} />
        </button>

        {showProjectDropdown && (
          <div className="absolute left-4 right-4 mt-1 bg-white border border-[#EAE7DF] rounded-lg shadow-lg z-50 overflow-hidden py-1">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setActiveProject(p);
                  setShowProjectDropdown(false);
                }}
                className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F2F0E9] transition-colors ${
                  p.id === activeProject.id ? 'text-[#828D7B] bg-[#FAF9F6] font-medium' : 'text-[#6B6862]'
                }`}
              >
                <span className="truncate">{p.name}</span>
                <span className="text-[10px] text-[#8C8980] font-mono shrink-0">{(p.wordCount / 1000).toFixed(1)}k字</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" id="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                isActive 
                  ? 'bg-white border border-[#E6E2D9] text-[#4A4843] shadow-sm border-l-4 border-l-[#828D7B] pl-2' 
                  : 'text-[#6B6862] hover:text-[#4A4843] hover:bg-white/40'
              }`}
              id={`nav-tab-${item.id}`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#828D7B]' : 'text-[#8C8980]'}`} />
              <span>{item.label}</span>
              {item.id === 'review' && (
                <span className="ml-auto bg-[#828D7B]/10 text-[#828D7B] text-[9px] px-1.5 py-0.5 rounded-full font-mono font-bold">
                  MATRIX
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Realtime Stats Display */}
      <div className="p-4 bg-[#FAF9F6]/50 border-t border-[#EAE7DF] space-y-3" id="sidebar-stats">
        <div className="flex items-center gap-2 text-[#4A4843] text-xs font-bold">
          <TrendingUp className="w-3.5 h-3.5 text-[#828D7B]" />
          <span>创作统计</span>
        </div>
        
        <div className="grid grid-cols-3 gap-1.5">
          <div className="bg-white p-2 rounded border border-[#E6E2D9] text-center shadow-xs">
            <span className="text-[9px] text-[#8C8980] block font-semibold">今日字数</span>
            <span className="text-xs font-mono font-bold text-[#4A4843] mt-0.5 block">{totalWordsToday.toLocaleString()}</span>
          </div>
          <div className="bg-white p-2 rounded border border-[#E6E2D9] text-center shadow-xs">
            <span className="text-[9px] text-[#8C8980] block font-semibold">本周字数</span>
            <span className="text-xs font-mono font-bold text-[#4A4843] mt-0.5 block">{totalWordsWeek.toLocaleString()}</span>
          </div>
          <div className="bg-white p-2 rounded border border-[#E6E2D9] text-center shadow-xs">
            <span className="text-[9px] text-[#8C8980] block font-semibold">累计字数</span>
            <span className="text-xs font-mono font-bold text-[#4A4843] mt-0.5 block">{(totalWordsAccumulated / 1000).toFixed(0)}k</span>
          </div>
        </div>
      </div>

      {/* Author Profile */}
      <div className="p-4 border-t border-[#EAE7DF] flex items-center justify-between bg-[#FAF9F6]/30" id="sidebar-profile">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#828D7B] flex items-center justify-center text-white font-bold text-xs shadow-sm">
            作
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#4A4843]">墨研学者</h4>
            <span className="text-[10px] text-[#828D7B] bg-[#828D7B]/10 px-1.5 py-0.5 rounded font-mono font-semibold inline-block mt-0.5">专业作家</span>
          </div>
        </div>
        <button className="text-[#8C8980] hover:text-[#4A4843] transition-colors cursor-pointer" id="sidebar-settings-btn" onClick={() => alert('墨研云端编辑器 - 云同步状态：已加密保存')}>
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
