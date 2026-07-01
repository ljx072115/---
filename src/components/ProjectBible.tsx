import React from 'react';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Save, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  Sparkles,
  ChevronRight,
  BookMarked
} from 'lucide-react';
import { Project, Setting, Chapter } from '../types';

interface ProjectBibleProps {
  activeProject: Project;
  settings: Setting[];
  setSettings: React.Dispatch<React.SetStateAction<Setting[]>>;
  chapters: Chapter[];
}

export default function ProjectBible({
  activeProject,
  settings,
  setSettings,
  chapters
}: ProjectBibleProps) {
  // Tabs for setting categories
  const categories = [
    { id: 'worldview', label: '世界观' },
    { id: 'character', label: '角色设定' },
    { id: 'villain', label: '反派设定' },
    { id: 'power', label: '力量体系' },
    { id: 'rules', label: '禁忌与法则' },
  ];

  const [activeCategory, setActiveCategory] = React.useState('worldview');
  const [selectedSettingId, setSelectedSettingId] = React.useState<string | null>(null);

  // Editing state
  const [isEditing, setIsEditing] = React.useState(false);
  const [editTitle, setEditTitle] = React.useState('');
  const [editDraft, setEditDraft] = React.useState('');
  const [editFormal, setEditFormal] = React.useState('');

  // Consistency audit state
  const [auditScore, setAuditScore] = React.useState(86);
  const [auditLoading, setAuditLoading] = React.useState(false);
  const [auditIssues, setAuditIssues] = React.useState<Array<{ type: string; title: string; description: string; solution: string }>>([
    {
      type: 'warning',
      title: '第一章主角感知机制描述轻度不一致',
      description: '第一章中描写林野由于高维病毒能够“在毫无光线的下水道，看清三米内的轮廓”，但在物理设定三大定律中提到，感知高维空间需注入稳定剂才能看清清晰色彩。',
      solution: '在第一章林野使用能力时补充他咬牙忍受视觉重影、低语冲击、和视界只呈现黑白灰暗沉光影的负荷描写，使其符合三大定律的惩罚法则。'
    },
    {
      type: 'error',
      title: '第四章阿修生还情节与飞船坠毁记录有物理冲突',
      description: '设定集记载：三年前“星火号”科考飞船在阿瓦隆-4号大气层遭遇等离子暴撕裂直接发生重力解体，无人生还。而第四章中阿修声称他在逃生舱里软着陆活了下来。',
      solution: '修改阿修的供述：他事实上并不是正常着陆的幸存者，而是被上古遗迹的引力牵引网捕获，飞船在被引力网捕获前已经解体。这不仅圆了生还逻辑，还能极大增强先驱者遗迹的恐怖科技感！'
    },
    {
      type: 'info',
      title: '世界观“星神之源”概念呼应建议',
      description: '第六章提到了联合政府掩盖实验失败。可以在第一章或第二章阿瓦隆哨所外部增加“阿瓦隆前哨巨型电磁屏蔽网”和“政府封锁核爆废墟标志”，为后面揭秘做更厚实的引线。',
      solution: '在第一章首段或林野飞船降落时，加入一段远景扫视，提及那些废弃的、带有政府封锁警示钢印的宏伟屏蔽塔。'
    }
  ]);

  // Filter settings based on active project and category
  const filteredSettings = settings.filter(
    s => s.projectId === activeProject.id && s.category === activeCategory
  );

  // Set initial selected item when tab changes
  React.useEffect(() => {
    if (filteredSettings.length > 0) {
      setSelectedSettingId(filteredSettings[0].id);
    } else {
      setSelectedSettingId(null);
    }
    setIsEditing(false);
  }, [activeCategory, activeProject.id]);

  const selectedSetting = settings.find(s => s.id === selectedSettingId);

  // Start editing
  const handleStartEdit = () => {
    if (!selectedSetting) return;
    setEditTitle(selectedSetting.title);
    setEditDraft(selectedSetting.draftContent);
    setEditFormal(selectedSetting.formalContent);
    setIsEditing(true);
  };

  // Save edit
  const handleSaveEdit = () => {
    if (!selectedSettingId) return;
    setSettings(settings.map(s => {
      if (s.id === selectedSettingId) {
        return {
          ...s,
          title: editTitle,
          draftContent: editDraft,
          formalContent: editFormal,
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
      }
      return s;
    }));
    setIsEditing(false);
  };

  // Add new setting item
  const handleAddNewSetting = () => {
    const newId = `set-${Date.now()}`;
    const newItem: Setting = {
      id: newId,
      projectId: activeProject.id,
      title: '未命名设定',
      category: activeCategory as any,
      draftContent: '请输入粗糙的脑洞想法（草稿）...',
      formalContent: '请输入经过梳理、严格逻辑闭环的正式设定内容...',
      lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
    setSettings([...settings, newItem]);
    setSelectedSettingId(newId);
    setEditTitle(newItem.title);
    setEditDraft(newItem.draftContent);
    setEditFormal(newItem.formalContent);
    setIsEditing(true);
  };

  // Delete setting item
  const handleDeleteSetting = (id: string) => {
    if (confirm('确认删除此设定项吗？此操作不可撤销。')) {
      const remaining = settings.filter(s => s.id !== id);
      setSettings(remaining);
      setSelectedSettingId(remaining.length > 0 ? remaining[0].id : null);
      setIsEditing(false);
    }
  };

  // Trigger Gemini consistency audit API
  const handleRunAudit = async () => {
    setAuditLoading(true);
    try {
      // Send settings and chapters list to backend
      const response = await fetch('/api/consistency-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: settings.filter(s => s.projectId === activeProject.id),
          recentChapters: chapters.filter(c => c.projectId === activeProject.id).map(c => ({
            number: c.number,
            title: c.title,
            pov: c.pov,
            setting: c.setting,
            objective: c.objective,
            conflict: c.conflict,
            pivot: c.pivot,
            climax: c.climax,
            emotionalTone: c.emotionalTone,
            content: c.content.substring(0, 400) // snippet for cost/token bounds
          }))
        })
      });

      if (!response.ok) {
        throw new Error('设定校验服务响应异常，请确保 GEMINI_API_KEY 已配置并启动后端。');
      }

      const data = await response.json();
      if (data && typeof data.overallScore === 'number') {
        setAuditScore(data.overallScore);
        setAuditIssues(data.issues || []);
      }
    } catch (e: any) {
      console.error('Audit settings logic error:', e);
      alert(e.message || '设定校验服务失败，请稍后重试。');
    } finally {
      setAuditLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-[#12151c] flex h-screen overflow-hidden font-sans" id="bible-view">
      {/* Left List Pane */}
      <div className="w-80 border-r border-[#1a1d24] bg-[#0d0f13]/80 flex flex-col h-full shrink-0" id="bible-list-pane">
        {/* Category selector header */}
        <div className="p-3 border-b border-[#1a1d24] flex gap-1 overflow-x-auto shrink-0 bg-[#0d0f13]" id="bible-categories">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded text-[10px] font-semibold transition-colors shrink-0 ${
                activeCategory === cat.id 
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                  : 'text-gray-400 hover:text-gray-200 hover:bg-[#181c25]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Action Header */}
        <div className="p-4 border-b border-[#1a1d24] flex justify-between items-center bg-[#111319]" id="bible-list-header">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">设定项目</span>
          <button 
            onClick={handleAddNewSetting}
            className="text-amber-500 hover:text-amber-400 font-medium text-[10px] flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded border border-amber-500/20 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>添加设定</span>
          </button>
        </div>

        {/* Settings items lists */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#181c24]" id="bible-settings-items-list">
          {filteredSettings.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-xs">
              该类目下暂无设定项，点击右上方“添加设定”开始完善。
            </div>
          ) : (
            filteredSettings.map((set) => (
              <button
                key={set.id}
                onClick={() => {
                  setSelectedSettingId(set.id);
                  setIsEditing(false);
                }}
                className={`w-full text-left p-4 flex items-center justify-between gap-3 transition-all ${
                  set.id === selectedSettingId 
                    ? 'bg-[#181d2a] border-l-2 border-amber-500' 
                    : 'hover:bg-[#13161e]'
                }`}
              >
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-gray-200 truncate">{set.title}</h4>
                  <span className="text-[10px] text-gray-500 font-mono mt-1 block">更新: {set.lastUpdated}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
              </button>
            ))
          )}
        </div>
      </div>

      {/* Center Editing Pane */}
      <div className="flex-1 overflow-y-auto p-6 border-r border-[#1a1d24] flex flex-col bg-[#12151c]" id="bible-editor-pane">
        {selectedSetting ? (
          <div className="flex-1 flex flex-col h-full">
            {/* Setting Header */}
            <div className="flex justify-between items-center pb-4 border-b border-[#242b38] mb-4 shrink-0">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-gray-100 truncate flex items-center gap-2">
                  <BookOpen className="w-4.5 h-4.5 text-amber-500" />
                  <span>{isEditing ? editTitle : selectedSetting.title}</span>
                </h2>
                <span className="text-[10px] text-gray-500 mt-1 block font-mono">
                  项目：{activeProject.name} • 类目：{categories.find(c => c.id === selectedSetting.category)?.label}
                </span>
              </div>

              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleSaveEdit}
                      className="bg-amber-500 hover:bg-amber-600 text-white rounded text-xs px-3 py-1.5 font-bold flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-amber-500/10"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>保存设定</span>
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="bg-[#242a38] hover:bg-[#30384a] text-gray-300 border border-[#30384a] rounded text-xs px-3 py-1.5 transition-all cursor-pointer"
                    >
                      取消
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleStartEdit}
                      className="bg-[#242a38] hover:bg-amber-500 hover:text-white text-gray-300 border border-[#30384a] rounded text-xs px-3 py-1.5 transition-all font-bold flex items-center gap-1 cursor-pointer"
                    >
                      编辑设定
                    </button>
                    <button
                      onClick={() => handleDeleteSetting(selectedSetting.id)}
                      className="bg-[#242a38] hover:bg-rose-500/15 hover:text-rose-500 text-gray-400 border border-[#30384a] hover:border-rose-500/20 rounded text-xs p-1.5 transition-all cursor-pointer"
                      title="删除此设定项"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Editing inputs or static values */}
            {isEditing ? (
              <div className="flex-1 space-y-4 text-xs flex flex-col overflow-y-auto">
                <div className="space-y-1">
                  <label className="text-gray-400 font-medium block">设定项标题</label>
                  <input 
                    type="text" 
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-[#12141a] border border-[#252b38] rounded p-2 text-gray-200 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                  {/* Draft thoughts (cerebral brainstorm) */}
                  <div className="flex flex-col">
                    <label className="text-gray-400 font-medium mb-1.5 flex items-center gap-1 shrink-0">
                      <span>脑洞草稿 (Draft Thoughts)</span>
                      <span className="text-[9px] text-gray-500 bg-[#1e2433] px-1 py-0.2 rounded font-mono font-normal">无序的想法、直觉草记</span>
                    </label>
                    <textarea 
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      placeholder="在这里自由写下关于这个设定或角色的零碎灵感、爽点或未整理剧情线索..."
                      className="flex-1 w-full bg-[#12141a] border border-[#252b38] rounded p-3 text-gray-300 font-mono text-[11px] leading-relaxed resize-none focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Formal detailed logic bibles */}
                  <div className="flex flex-col">
                    <label className="text-gray-400 font-medium mb-1.5 flex items-center gap-1 shrink-0">
                      <span>正式设定 (Formal Bible Lore)</span>
                      <span className="text-[9px] text-emerald-500 bg-emerald-500/10 px-1 py-0.2 rounded font-mono font-normal">逻辑严密、无逻辑冲突的版本</span>
                    </label>
                    <textarea 
                      value={editFormal}
                      onChange={(e) => setEditFormal(e.target.value)}
                      placeholder="在这里写下经过推敲、逻辑严丝合缝的设定圣经。这个版本将被用作交叉大纲一致性检测的数据源..."
                      className="flex-1 w-full bg-[#12141a] border border-[#252b38] rounded p-3 text-gray-300 font-mono text-[11px] leading-relaxed resize-none focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 space-y-5 text-xs overflow-y-auto">
                {/* Visual side-by-side or stacked split */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Draft Thoughts */}
                  <div className="bg-[#171a22]/60 rounded-xl border border-[#242b38]/60 p-4">
                    <span className="text-[10px] text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded font-bold uppercase tracking-wider block w-fit mb-3">
                      脑洞想法 (DRAFT)
                    </span>
                    <div className="text-[11px] text-gray-300 font-mono leading-relaxed whitespace-pre-wrap">
                      {selectedSetting.draftContent}
                    </div>
                  </div>

                  {/* Formal Lore */}
                  <div className="bg-[#171a22]/60 rounded-xl border border-[#242b38]/60 p-4">
                    <span className="text-[10px] text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded font-bold uppercase tracking-wider block w-fit mb-3">
                      正式编年/设定 (FORMAL BIBLE)
                    </span>
                    <div className="text-[11px] text-gray-300 font-mono leading-relaxed whitespace-pre-wrap">
                      {selectedSetting.formalContent}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <BookMarked className="w-12 h-12 text-gray-600 mb-3" />
            <h3 className="font-bold text-gray-300 text-xs">暂无选定项</h3>
            <p className="text-[11px] text-gray-500 max-w-xs mt-1.5">
              点击左侧列表中任意设定项目，或点击“添加设定”开始你的世界设定集。
            </p>
          </div>
        )}
      </div>

      {/* Right Consistency Auditor Panel */}
      <div className="w-80 border-l border-[#1a1d24] bg-[#0d0f13]/80 p-5 overflow-y-auto flex flex-col gap-4 shrink-0" id="bible-consistency-panel">
        {/* Header */}
        <div className="pb-3 border-b border-[#1a1d24] shrink-0">
          <h3 className="font-bold text-gray-100 text-xs flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            <span>设定一致性校验仪</span>
          </h3>
          <p className="text-[10px] text-gray-500 mt-1">深度校验全书设定与章节逻辑硬伤。</p>
        </div>

        {/* Health Score Meter */}
        <div className="bg-[#171a22] p-4 rounded-xl border border-[#242b38] flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-[10px] text-gray-500 font-semibold block uppercase">逻辑闭环健康度</span>
            <span className="text-2xl font-mono font-bold text-gray-100 block mt-1">{auditScore}%</span>
            <span className="text-[9px] text-amber-500 bg-amber-500/10 px-1.5 py-0.2 rounded mt-1 inline-block">
              {auditScore >= 90 ? '逻辑完美闭环' : auditScore >= 75 ? '有轻微冲突漏洞' : '存在严重设定硬伤'}
            </span>
          </div>
          <div className="relative w-14 h-14 shrink-0">
            <svg className="w-full h-full -rotate-90">
              <circle cx="28" cy="28" r="24" className="stroke-gray-800 fill-none" strokeWidth="4" />
              <circle cx="28" cy="28" r="24" className={`fill-none stroke-current transition-all ${
                auditScore >= 90 ? 'text-emerald-500' : auditScore >= 75 ? 'text-amber-500' : 'text-rose-500'
              }`} strokeWidth="4" strokeDasharray="150" strokeDashoffset={150 - (150 * auditScore) / 100} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-gray-400">
              {auditScore}/100
            </div>
          </div>
        </div>

        {/* Trigger audit */}
        <button
          onClick={handleRunAudit}
          disabled={auditLoading}
          className="w-full bg-[#1e2433] hover:bg-[#283145] border border-[#2c354a] hover:border-amber-500/40 text-amber-400 py-2 rounded text-[11px] font-bold flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer"
          id="btn-run-consistency-audit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${auditLoading ? 'animate-spin' : ''}`} />
          <span>{auditLoading ? '正在检索逻辑悖论...' : '深度跑一次设定逻辑交叉审计'}</span>
        </button>

        {/* Audit reports lists */}
        <div className="flex-1 space-y-3 overflow-y-auto" id="consistency-audit-results">
          {auditIssues.length === 0 ? (
            <div className="text-center py-8 text-gray-600 text-[11px]">
              设定和前文完美契合！暂未发现任何逻辑漏洞或世界观崩塌点。
            </div>
          ) : (
            auditIssues.map((issue, idx) => (
              <div 
                key={idx} 
                className={`p-3.5 rounded-lg border text-xs space-y-2 leading-relaxed ${
                  issue.type === 'error' 
                    ? 'bg-rose-500/5 border-rose-500/15' 
                    : issue.type === 'warning'
                      ? 'bg-amber-500/5 border-amber-500/15'
                      : 'bg-blue-500/5 border-blue-500/15'
                }`}
              >
                {/* Badge title */}
                <div className="flex items-start gap-1.5">
                  {issue.type === 'error' ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                  ) : issue.type === 'warning' ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                  )}
                  <h4 className={`font-bold text-[11px] ${
                    issue.type === 'error' ? 'text-rose-400' : issue.type === 'warning' ? 'text-amber-400' : 'text-blue-400'
                  }`}>
                    {issue.title}
                  </h4>
                </div>

                {/* Description */}
                <p className="text-[10px] text-gray-400 text-justify">
                  {issue.description}
                </p>

                {/* AI Solution */}
                <div className="pt-2 border-t border-[#1e2330]/60 space-y-1">
                  <span className="text-[9px] text-emerald-500 font-bold uppercase block tracking-wider">AI 圆谎/修复方案</span>
                  <p className="text-[10px] text-gray-300 text-justify">
                    {issue.solution}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
