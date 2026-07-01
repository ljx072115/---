import React from 'react';
import { Sparkles, Brain, Compass, Users, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { Project, Chapter, Setting, ChapterPlan, ProjectEvent, TimelineNode } from '../types';

interface AIProjectInitializerProps {
  isOpen: boolean;
  onClose: () => void;
  projectMeta: {
    name: string;
    genre: string;
    pov: string;
    style: string;
    desc: string;
    model: string;
    targetWordCount: string;
    sentenceLength: string;
    feedbackFreq: string;
    panelWrite: string;
  };
  onComplete: (data: {
    project: Project;
    settings: Setting[];
    chapterPlans: ChapterPlan[];
    chapters: Chapter[];
    genesisEvent: ProjectEvent;
    timeline: TimelineNode[];
  }) => void;
}

type StepStatus = 'pending' | 'processing' | 'completed' | 'failed';

interface StepItem {
  id: number;
  label: string;
  desc: string;
  icon: React.ReactNode;
  status: StepStatus;
}

export default function AIProjectInitializer({
  isOpen,
  onClose,
  projectMeta,
  onComplete
}: AIProjectInitializerProps) {
  const [steps, setSteps] = React.useState<StepItem[]>([
    {
      id: 1,
      label: '宇宙本源与物理天轨设定 (Worldview)',
      desc: '生成宏大世界观背景、核心超凡力量阶梯与生存三大禁律法则...',
      icon: <Compass className="w-5 h-5" />,
      status: 'pending'
    },
    {
      id: 2,
      label: '命定主角、宿敌与同伴清单 (Characters)',
      desc: '雕琢主角专属异能机缘、宿敌利益熏心动机，建立立体的人物圣经...',
      icon: <Users className="w-5 h-5" />,
      status: 'pending'
    },
    {
      id: 3,
      label: '黄金五章细纲与主线逻辑 (OutlinePlanner)',
      desc: '基于世界观与人物冲突，串行推演前五章功能、逆转契约及阻碍阻力...',
      icon: <Brain className="w-5 h-5" />,
      status: 'pending'
    },
    {
      id: 4,
      label: '激活草稿箱与首章写作导引 (Genesis)',
      desc: '深度编排并构建首章高冲突性草稿大纲，写入创作账本中...',
      icon: <Sparkles className="w-5 h-5" />,
      status: 'pending'
    }
  ]);

  const [currentStepId, setCurrentStepId] = React.useState<number>(1);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [generationLogs, setGenerationLogs] = React.useState<string[]>([]);
  
  // Storage for intermediate results
  const [generatedWorldview, setGeneratedWorldview] = React.useState<any>(null);
  const [generatedCharacters, setGeneratedCharacters] = React.useState<any>(null);
  const [generatedOutline, setGeneratedOutline] = React.useState<any>(null);

  // Auto-run when opened
  React.useEffect(() => {
    if (isOpen) {
      startSequentialGeneration();
    }
  }, [isOpen]);

  const addLog = (message: string) => {
    setGenerationLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const updateStepStatus = (id: number, status: StepStatus) => {
    setSteps(prev => prev.map(step => step.id === id ? { ...step, status } : step));
  };

  const startSequentialGeneration = async () => {
    setErrorMessage(null);
    setGenerationLogs([]);
    setCurrentStepId(1);
    
    // Reset steps
    setSteps([
      {
        id: 1,
        label: '宇宙本源与物理天轨设定 (Worldview)',
        desc: '生成宏大世界观背景、核心超凡力量阶梯与生存三大禁律法则...',
        icon: <Compass className="w-5 h-5" />,
        status: 'pending'
      },
      {
        id: 2,
        label: '命定主角、宿敌与同伴清单 (Characters)',
        desc: '雕琢主角专属异能机缘、宿敌利益熏心动机，建立立体的人物圣经...',
        icon: <Users className="w-5 h-5" />,
        status: 'pending'
      },
      {
        id: 3,
        label: '黄金五章细纲与主线逻辑 (OutlinePlanner)',
        desc: '基于世界观与人物冲突，串行推演前五章功能、逆转契约及阻碍阻力...',
        icon: <Brain className="w-5 h-5" />,
        status: 'pending'
      },
      {
        id: 4,
        label: '激活草稿箱与首章写作导引 (Genesis)',
        desc: '深度编排并构建首章高冲突性草稿大纲，写入创作账本中...',
        icon: <Sparkles className="w-5 h-5" />,
        status: 'pending'
      }
    ]);

    const projectId = `proj-${Date.now()}`;
    const povName = projectMeta.pov.trim() || '林野';

    try {
      // -------------------------------------------------------------
      // Step 1: Generate Worldview
      // -------------------------------------------------------------
      setCurrentStepId(1);
      updateStepStatus(1, 'processing');
      addLog(`开始串行初始化。正在向 AI 申请创世推演...`);
      addLog(`[步骤 1/4] 启动星天命轨，正在智构《${projectMeta.name}》世界设定圣经...`);

      const wvResponse = await fetch('/api/ai-init-worldview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: projectMeta.name,
          genre: projectMeta.genre,
          pov: povName,
          style: projectMeta.style,
          desc: projectMeta.desc
        })
      });

      if (!wvResponse.ok) {
        throw new Error('生成世界观设定失败，请检查网络或重试。');
      }

      const worldviewData = await wvResponse.json();
      setGeneratedWorldview(worldviewData);
      updateStepStatus(1, 'completed');
      addLog(`世界设定生成成功！已构筑【${worldviewData.worldview?.title || '世界观背景'}】、已设定【${worldviewData.power?.title || '修行力量谱系'}】和【${worldviewData.rules?.title || '天轨法则'}】。`);

      // -------------------------------------------------------------
      // Step 2: Generate Characters
      // -------------------------------------------------------------
      setCurrentStepId(2);
      updateStepStatus(2, 'processing');
      addLog(`[步骤 2/4] 启动众生画卷，正在根据世界本源推演主角、反派及关键伴侣宿命纠葛...`);

      const worldviewContent = `世界观: ${worldviewData.worldview?.formalContent || ''}. 战力谱系: ${worldviewData.power?.formalContent || ''}. 法则: ${worldviewData.rules?.formalContent || ''}`;

      const charResponse = await fetch('/api/ai-init-characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: projectMeta.name,
          genre: projectMeta.genre,
          pov: povName,
          style: projectMeta.style,
          worldviewContent
        })
      });

      if (!charResponse.ok) {
        throw new Error('生成小说角色清单失败，请检查网络或重试。');
      }

      const charactersData = await charResponse.json();
      setGeneratedCharacters(charactersData);
      updateStepStatus(2, 'completed');
      addLog(`角色设定推演成功！已确立主角档案【${charactersData.character?.title || '主角设定'}】、宿敌宿命【${charactersData.villain?.title || '宿敌反派'}】与助力羁绊【${charactersData.companion?.title || '核心伙伴'}】。`);

      // -------------------------------------------------------------
      // Step 3: Generate Outline
      // -------------------------------------------------------------
      setCurrentStepId(3);
      updateStepStatus(3, 'processing');
      addLog(`[步骤 3/4] 启动天机沙盒，正在推演符合《黄金三章》和高戏剧强度的前五章分章大纲(OutlinePlanner)...`);

      const outlineResponse = await fetch('/api/ai-init-outline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: projectMeta.name,
          genre: projectMeta.genre,
          pov: povName,
          worldview: worldviewContent,
          character: charactersData.character?.formalContent,
          villain: charactersData.villain?.formalContent
        })
      });

      if (!outlineResponse.ok) {
        throw new Error('生成黄金章节大纲失败，请检查网络或重试。');
      }

      const outlineData = await outlineResponse.json();
      setGeneratedOutline(outlineData);
      updateStepStatus(3, 'completed');
      addLog(`黄金章节大纲推演成功！共设计 ${outlineData.chapters?.length || 0} 章黄金细纲，情绪与张力曲线均已配置就绪。`);

      // -------------------------------------------------------------
      // Step 4: Finalize and Assemble
      // -------------------------------------------------------------
      setCurrentStepId(4);
      updateStepStatus(4, 'processing');
      addLog(`[步骤 4/4] 正在拼装全套创世资产，建立符合 ledger 规范的数据映射...`);

      // Create Settings
      const finalSettings: Setting[] = [
        {
          id: `set-worldview-${projectId}`,
          projectId,
          title: worldviewData.worldview?.title || '世界观设定',
          category: 'worldview',
          draftContent: worldviewData.worldview?.draftContent || '',
          formalContent: worldviewData.worldview?.formalContent || '',
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        {
          id: `set-power-${projectId}`,
          projectId,
          title: worldviewData.power?.title || '修行与力量能级谱系',
          category: 'power',
          draftContent: worldviewData.power?.draftContent || '',
          formalContent: worldviewData.power?.formalContent || '',
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        {
          id: `set-rules-${projectId}`,
          projectId,
          title: worldviewData.rules?.title || '天轨三大法则禁忌',
          category: 'rules',
          draftContent: worldviewData.rules?.draftContent || '',
          formalContent: worldviewData.rules?.formalContent || '',
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        {
          id: `set-character-${projectId}`,
          projectId,
          title: charactersData.character?.title || `主角档案: ${povName}`,
          category: 'character',
          draftContent: charactersData.character?.draftContent || '',
          formalContent: charactersData.character?.formalContent || '',
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        {
          id: `set-villain-${projectId}`,
          projectId,
          title: charactersData.villain?.title || '宿敌设定',
          category: 'villain',
          draftContent: charactersData.villain?.draftContent || '',
          formalContent: charactersData.villain?.formalContent || '',
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        },
        {
          id: `set-companion-${projectId}`,
          projectId,
          title: charactersData.companion?.title || '关键盟友',
          category: 'gimmick', // Use gimmick category to house companions/extra lore safely
          draftContent: charactersData.companion?.draftContent || '',
          formalContent: charactersData.companion?.formalContent || '',
          lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16)
        }
      ];

      // Create Chapter Plans
      const finalChapterPlans: ChapterPlan[] = (outlineData.chapters || []).map((chap: any, idx: number) => ({
        id: `plan-${projectId}-${chap.chapterNum || (idx + 1)}`,
        projectId,
        chapterNum: chap.chapterNum || (idx + 1),
        title: chap.title || `第 ${chap.chapterNum} 章大纲`,
        functionDesc: chap.functionDesc || '',
        mustDo: chap.mustDo || '',
        target: chap.target || '字数在3000字左右',
        obstacles: chap.obstacles || '',
        action: chap.action || '',
        result: chap.result || '',
        hook: chap.hook || '',
        status: chap.chapterNum === 1 ? 'draft' : 'unstarted'
      }));

      // Create Chapters (with the first chapter draft to let them start immediately)
      const firstChapMeta = outlineData.chapters?.[0] || {};
      const initialChapterContent = firstChapMeta.initialContent 
        ? `<!-- 智能AI创世大纲预设 -->\n【本章大纲契约】\n核心使命：${firstChapMeta.mustDo || '激活力量/展示成长'}\n阻碍阻力：${firstChapMeta.obstacles || '宿敌包围/物理规则'}\n破局行动：${firstChapMeta.action || '爆发反打'}\n\n【草稿箱初始正文预览】\n${firstChapMeta.initialContent}\n\n在此续写您的首章宏大篇章正文...`
        : `<!-- 智能AI创世大纲预设 -->\n【第 1 章大纲契约】\n核心使命：探索遗迹，踏上复仇或崛起之途\n\n【正文】\n第一章正文开始...`;

      const finalChapters: Chapter[] = [
        {
          id: `chap-${projectId}-1`,
          projectId,
          number: 1,
          title: firstChapMeta.title || '序章/起航之战',
          status: 'Draft',
          wordCount: 500,
          content: initialChapterContent,
          pov: povName,
          setting: worldviewData.worldview?.title || '开篇世界设定',
          objective: firstChapMeta.mustDo || '完成初始爆发',
          conflict: firstChapMeta.obstacles || '天规限制或强敌阻碍',
          pivot: '获得奇遇/扭转乾坤',
          climax: '战胜首个危机',
          emotionalTone: '热血、震撼、期待',
          tags: [projectMeta.style, projectMeta.genre]
        }
      ];

      // Create Genesis Event Log
      const genesisEvent: ProjectEvent = {
        id: `event-genesis-${Date.now()}`,
        projectId,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        type: 'create',
        title: `AI智脑首发《${projectMeta.name}》创世建册`,
        details: `项目通过多级 Gemini 智能体全串行深度推演！成功生成【${projectMeta.genre}】背景设定 3 项、专属主角及宿敌反派配角卡 3 份、黄金前5章分章大纲设计及第1章写作提示。已完美注入本地创作库！`
      };

      // Create Project Instance
      const finalProject: Project = {
        id: projectId,
        name: projectMeta.name.trim(),
        genre: projectMeta.genre,
        tags: [projectMeta.style, 'AI深度首创', '神级大纲'],
        description: projectMeta.desc.trim() || `一部融合了 ${projectMeta.style} 节奏与深邃世界观的网文神作。主角为 ${povName}。`,
        status: 'In Progress',
        wordCount: 500,
        targetWordCount: parseInt(projectMeta.targetWordCount) || 300000,
        progress: 0,
        lastUpdated: new Date().toISOString().replace('T', ' ').substring(0, 16),
        targetDate: '2026-12-31',
        language: '简体中文',
        pov: povName,
        tense: '现在时',
        notes: `由 ${projectMeta.model} AI 串行圣经系统深度智构。`,
        stylePreset: projectMeta.style,
        styleSentenceLength: projectMeta.sentenceLength,
        styleFeedbackFreq: projectMeta.feedbackFreq,
        stylePanelWrite: projectMeta.panelWrite,
        stylePacing: '快节奏、大冲突',
        styleDialogueDensity: '高（对白推进）',
        styleDescriptionDensity: '适中（重感官描写）',
        stylePanelFreq: '每3-4章露面',
        styleHumor: '偏幽默讽刺',
        styleCruelty: '合理逻辑高能对抗',
        styleRomanceWeight: '单女主或无感情线（专心崛起）',
        styleDetailsNote: '严密遵守高感官描绘与时空物理红线，绝无AI水文。'
      };

      // Create initial Timeline Nodes (Outline items)
      const finalTimelineNodes: TimelineNode[] = [
        {
          id: `node-${projectId}-1`,
          projectId,
          day: '第1天',
          event: outlineData.chapters?.[0]?.title || '故事黄金开局，主要冲突爆发。',
          pov: povName,
          tension: 3,
          notes: outlineData.chapters?.[0]?.mustDo || '主角初露锋芒，确立核心成长目标。'
        },
        {
          id: `node-${projectId}-2`,
          projectId,
          day: '第3天',
          event: outlineData.chapters?.[1]?.title || '遭遇关键阻碍，危机步步紧逼。',
          pov: povName,
          tension: 4,
          notes: outlineData.chapters?.[1]?.mustDo || '主角面临选择，探索未知力量。'
        },
        {
          id: `node-${projectId}-3`,
          projectId,
          day: '第5天',
          event: outlineData.chapters?.[2]?.title || '首个戏剧性高潮，局势发生重大反转。',
          pov: povName,
          tension: 5,
          notes: outlineData.chapters?.[2]?.mustDo || '多方冲突爆发，主角在生死一线中取得重大进展。'
        }
      ];

      // Put things to localStorage for persistent security
      const existingProjects = JSON.parse(localStorage.getItem('studio-projects') || '[]');
      const existingSettings = JSON.parse(localStorage.getItem('studio-settings') || '[]');
      const existingPlans = JSON.parse(localStorage.getItem('studio-plans') || '[]');
      const existingChapters = JSON.parse(localStorage.getItem('studio-chapters') || '[]');
      const existingEvents = JSON.parse(localStorage.getItem('studio-events') || '[]');
      const existingTimeline = JSON.parse(localStorage.getItem('studio-timeline') || '[]');

      localStorage.setItem('studio-projects', JSON.stringify([finalProject, ...existingProjects]));
      localStorage.setItem('studio-settings', JSON.stringify([...finalSettings, ...existingSettings]));
      localStorage.setItem('studio-plans', JSON.stringify([...finalChapterPlans, ...existingPlans]));
      localStorage.setItem('studio-chapters', JSON.stringify([...finalChapters, ...existingChapters]));
      localStorage.setItem('studio-events', JSON.stringify([genesisEvent, ...existingEvents]));
      localStorage.setItem('studio-timeline', JSON.stringify([...finalTimelineNodes, ...existingTimeline]));
      localStorage.setItem('studio-active-project-id', JSON.stringify(projectId));

      updateStepStatus(4, 'completed');
      addLog(`资产拼装、映射契约组装成功！所有设定完美就绪。即将载入...`);

      // Small delay for visual completion gratification
      setTimeout(() => {
        onComplete({
          project: finalProject,
          settings: finalSettings,
          chapterPlans: finalChapterPlans,
          chapters: finalChapters,
          genesisEvent,
          timeline: finalTimelineNodes
        });
      }, 1200);

    } catch (err: any) {
      console.error(err);
      const errText = err.message || '生成期间服务器发生未知错误';
      setErrorMessage(errText);
      updateStepStatus(currentStepId, 'failed');
      addLog(`⚠️ 智构中断: ${errText}`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#4A4843]/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fade-in" id="ai-project-initializer">
      <div className="bg-[#FAF9F6] border border-[#EAE7DF] rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden" id="ai-initializer-card">
        {/* Header */}
        <div className="bg-[#828D7B] p-6 text-white shrink-0 relative flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center animate-pulse">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold tracking-tight">AI 智驱创世引擎 • 串行架构圣经</h3>
            <p className="text-xs text-[#FAF9F6]/80 mt-0.5">正在利用多智能体模型链全自动生成《${projectMeta.name}》设定大纲及人物谱系...</p>
          </div>
        </div>

        {/* Content steps */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          <div className="space-y-4">
            {steps.map(step => (
              <div
                key={step.id}
                className={`flex gap-4 p-4 rounded-xl border transition-all duration-300 ${
                  step.status === 'processing'
                    ? 'bg-[#828D7B]/10 border-[#828D7B] shadow-sm'
                    : step.status === 'completed'
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : step.status === 'failed'
                    ? 'bg-rose-50/50 border-rose-200'
                    : 'bg-white border-[#EAE7DF] opacity-65'
                }`}
              >
                {/* Icon wrapper */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  step.status === 'processing'
                    ? 'bg-[#828D7B] text-white animate-spin-slow'
                    : step.status === 'completed'
                    ? 'bg-emerald-500 text-white'
                    : step.status === 'failed'
                    ? 'bg-rose-500 text-white'
                    : 'bg-[#FAF9F6] text-[#8C8980] border border-[#EAE7DF]'
                }`}>
                  {step.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : step.icon}
                </div>

                {/* Text description */}
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between items-center">
                    <h4 className={`text-sm font-bold truncate ${
                      step.status === 'processing' ? 'text-[#828D7B]' : 'text-[#4A4843]'
                    }`}>
                      {step.label}
                    </h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full uppercase shrink-0 font-bold tracking-wider">
                      {step.status === 'processing' && (
                        <span className="text-[#828D7B] animate-pulse flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-[#828D7B] rounded-full animate-ping" />
                          推演中...
                        </span>
                      )}
                      {step.status === 'completed' && <span className="text-emerald-600 font-bold">● 完成</span>}
                      {step.status === 'failed' && <span className="text-rose-600 font-bold">● 失败</span>}
                      {step.status === 'pending' && <span className="text-gray-400">待开始</span>}
                    </span>
                  </div>
                  <p className="text-xs text-[#8C8980] mt-1 line-clamp-1">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Error view */}
          {errorMessage && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3 items-start animate-shake" id="ai-init-error">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h5 className="text-xs font-bold text-rose-800">创世引擎发生偏折</h5>
                <p className="text-xs text-rose-600 mt-1">{errorMessage}</p>
                <div className="flex gap-3 mt-3">
                  <button
                    onClick={startSequentialGeneration}
                    className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    重新进行串行规划
                  </button>
                  <button
                    onClick={onClose}
                    className="px-3 py-1 bg-white hover:bg-rose-100 text-rose-700 border border-rose-200 rounded text-xs font-bold transition-all cursor-pointer"
                  >
                    放弃并返回
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Log viewer terminal */}
          <div className="bg-[#1E1E1E] text-emerald-400 font-mono text-[10px] p-4 rounded-xl max-h-[160px] overflow-y-auto space-y-1.5 shadow-inner border border-black/40">
            <div className="text-[#8C8980] border-b border-white/10 pb-1 mb-2 flex justify-between items-center shrink-0">
              <span>🖥️ CORE LOGS TERMINAL</span>
              <span className="animate-pulse">● CONNECTED</span>
            </div>
            {generationLogs.length === 0 ? (
              <div className="text-white/40 animate-pulse">正在激活智能沙盒节点...</div>
            ) : (
              generationLogs.map((log, index) => (
                <div key={index} className="leading-relaxed whitespace-pre-wrap">{log}</div>
              ))
            )}
          </div>
        </div>

        {/* Info Footer */}
        <div className="px-6 py-4 border-t border-[#EAE7DF] bg-[#FAF9F6] flex justify-between items-center shrink-0 text-[11px] text-[#8C8980]">
          <span className="flex items-center gap-1.5 font-mono">
            🛡️ 创世大智能体联测 • 严守设定一致性与风格红线
          </span>
          <span>
            预计耗时 12-20s
          </span>
        </div>
      </div>
    </div>
  );
}
